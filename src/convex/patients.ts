import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser } from "./users";

export const getPatientByPatientId = query({
  args: { patientId: v.string() },
  handler: async (ctx, args) => {
    const currentUser = await getCurrentUser(ctx);
    if (!currentUser) {
      throw new Error("Not authenticated");
    }

    if (currentUser.role !== "doctor" && currentUser.role !== "pharmacy") {
      throw new Error("Unauthorized: Only doctors and pharmacies can search patients");
    }

    const patient = await ctx.db
      .query("users")
      .withIndex("by_patientId", (q) => q.eq("patientId", args.patientId))
      .first();

    return patient;
  },
});

export const updatePatientProfile = mutation({
  args: {
    name: v.optional(v.string()),
    dateOfBirth: v.optional(v.string()),
    bloodGroup: v.optional(v.string()),
    allergies: v.optional(v.array(v.string())),
    emergencyContact: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const currentUser = await getCurrentUser(ctx);
    if (!currentUser) {
      throw new Error("Not authenticated");
    }

    if (currentUser.role !== "patient") {
      throw new Error("Only patients can update their profile");
    }

    await ctx.db.patch(currentUser._id, args);
    return { success: true };
  },
});

export const generatePatientId = mutation({
  args: {},
  handler: async (ctx) => {
    const currentUser = await getCurrentUser(ctx);
    if (!currentUser) {
      throw new Error("Not authenticated");
    }

    if (currentUser.patientId) {
      return currentUser.patientId;
    }

    const patientId = `PAT${Date.now()}${Math.floor(Math.random() * 1000)}`;
    await ctx.db.patch(currentUser._id, { patientId });
    return patientId;
  },
});

export const linkPatientId = mutation({
  args: { patientId: v.string() },
  handler: async (ctx, args) => {
    const currentUser = await getCurrentUser(ctx);
    if (!currentUser) {
      throw new Error("Not authenticated");
    }

    if (currentUser.patientId && currentUser.patientId === args.patientId) {
      // Already linked with same ID, nothing to do
      return { success: true, message: "Already linked", patientId: currentUser.patientId };
    }

    if (currentUser.patientId && currentUser.patientId !== args.patientId) {
      throw new Error("You already have a different Patient ID linked to this account");
    }

    const existing = await ctx.db
      .query("users")
      .withIndex("by_patientId", (q) => q.eq("patientId", args.patientId))
      .unique();

    if (existing && existing._id !== currentUser._id) {
      // If the existing owner has Aadhaar verified, do NOT allow takeover.
      if (existing.aadhaarVerified) {
        throw new Error(
          "This Patient ID is already registered to another account and Aadhaar-verified. Please sign in with that account."
        );
      }

      // Migrate patient profile fields from the old (unverified) account into the current user, if missing.
      const migratedData: Record<string, unknown> = {};
      const patientFields = ["name", "dateOfBirth", "bloodGroup", "allergies", "emergencyContact"] as const;
      for (const key of patientFields) {
        const currentVal = (currentUser as any)[key];
        const oldVal = (existing as any)[key];
        if ((currentVal === undefined || currentVal === null) && oldVal !== undefined && oldVal !== null) {
          migratedData[key] = oldVal;
        }
      }

      await ctx.db.patch(currentUser._id, {
        patientId: args.patientId,
        role: currentUser.role ?? "patient",
        ...migratedData,
      });

      // Remove the patientId from the old unverified account.
      await ctx.db.patch(existing._id, { patientId: undefined });

      return { success: true, patientId: args.patientId, migrated: Object.keys(migratedData).length > 0 };
    }

    await ctx.db.patch(currentUser._id, {
      patientId: args.patientId,
      role: currentUser.role ?? "patient",
    });

    return { success: true, patientId: args.patientId };
  },
});