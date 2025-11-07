import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser } from "./users";

export const getMyPrescriptions = query({
  args: {},
  handler: async (ctx) => {
    const currentUser = await getCurrentUser(ctx);
    if (!currentUser || currentUser.role !== "patient") {
      throw new Error("Unauthorized");
    }

    if (!currentUser.patientId) {
      return [];
    }

    const prescriptions = await ctx.db
      .query("prescriptions")
      .withIndex("by_patientId", (q) => q.eq("patientId", currentUser.patientId!))
      .collect();

    return prescriptions.sort((a, b) => new Date(b.issuedDate).getTime() - new Date(a.issuedDate).getTime());
  },
});

export const getPatientPrescriptions = query({
  args: { patientId: v.string() },
  handler: async (ctx, args) => {
    const currentUser = await getCurrentUser(ctx);
    if (!currentUser) {
      throw new Error("Not authenticated");
    }

    if (currentUser.role !== "doctor" && currentUser.role !== "pharmacy") {
      throw new Error("Unauthorized");
    }

    const prescriptions = await ctx.db
      .query("prescriptions")
      .withIndex("by_patientId", (q) => q.eq("patientId", args.patientId))
      .collect();

    return prescriptions.sort((a, b) => new Date(b.issuedDate).getTime() - new Date(a.issuedDate).getTime());
  },
});

export const createPrescription = mutation({
  args: {
    patientId: v.string(),
    medications: v.array(v.object({
      name: v.string(),
      dosage: v.string(),
      frequency: v.string(),
      duration: v.string(),
    })),
    diagnosis: v.string(),
    notes: v.optional(v.string()),
    issuedDate: v.string(),
  },
  handler: async (ctx, args) => {
    const currentUser = await getCurrentUser(ctx);
    if (!currentUser || currentUser.role !== "doctor") {
      throw new Error("Only doctors can create prescriptions");
    }

    const prescriptionId = await ctx.db.insert("prescriptions", {
      ...args,
      doctorId: currentUser._id,
      doctorName: currentUser.name || "Unknown Doctor",
      status: "pending",
    });

    return prescriptionId;
  },
});

export const updatePrescriptionStatus = mutation({
  args: {
    prescriptionId: v.id("prescriptions"),
    status: v.union(v.literal("pending"), v.literal("dispensed"), v.literal("cancelled")),
  },
  handler: async (ctx, args) => {
    const currentUser = await getCurrentUser(ctx);
    if (!currentUser || currentUser.role !== "pharmacy") {
      throw new Error("Only pharmacies can update prescription status");
    }

    const updateData: any = { status: args.status };
    
    if (args.status === "dispensed") {
      updateData.dispensedBy = currentUser._id;
      updateData.dispensedAt = Date.now();
    }

    await ctx.db.patch(args.prescriptionId, updateData);
    return { success: true };
  },
});
