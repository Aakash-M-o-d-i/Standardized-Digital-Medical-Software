import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { getCurrentUser } from "./users";

export const completeOnboarding = mutation({
  args: {
    role: v.union(v.literal("patient"), v.literal("doctor"), v.literal("pharmacy")),
    name: v.string(),
    specialization: v.optional(v.string()),
    licenseNumber: v.optional(v.string()),
    pharmacyName: v.optional(v.string()),
    pharmacyLicense: v.optional(v.string()),
    dateOfBirth: v.optional(v.string()),
    bloodGroup: v.optional(v.string()),
    emergencyContact: v.optional(v.string()),
    aadhaarNumber: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const currentUser = await getCurrentUser(ctx);
    if (!currentUser) {
      throw new Error("Not authenticated");
    }

    const updateData: any = {
      role: args.role,
      name: args.name,
    };

    if (args.role === "patient") {
      const patientId = `PAT${Date.now()}${Math.floor(Math.random() * 1000)}`;
      updateData.patientId = patientId;
      updateData.dateOfBirth = args.dateOfBirth;
      updateData.bloodGroup = args.bloodGroup;
      updateData.allergies = [];
      if (args.emergencyContact) updateData.emergencyContact = args.emergencyContact;
      if (args.aadhaarNumber) updateData.aadhaarNumber = args.aadhaarNumber;
    } else if (args.role === "doctor") {
      updateData.specialization = args.specialization;
      updateData.licenseNumber = args.licenseNumber;
    } else if (args.role === "pharmacy") {
      updateData.pharmacyName = args.pharmacyName;
      updateData.pharmacyLicense = args.pharmacyLicense;
    }

    await ctx.db.patch(currentUser._id, updateData);
    return { success: true };
  },
});