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
