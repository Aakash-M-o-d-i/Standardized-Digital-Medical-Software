import { v } from "convex/values";
import { mutation, query, action } from "./_generated/server";
import { getCurrentUser } from "./users";

export const getMyReports = query({
  args: {},
  handler: async (ctx) => {
    const currentUser = await getCurrentUser(ctx);
    if (!currentUser || currentUser.role !== "patient") {
      throw new Error("Unauthorized");
    }

    if (!currentUser.patientId) {
      return [];
    }

    const reports = await ctx.db
      .query("medicalReports")
      .withIndex("by_patientId", (q) => q.eq("patientId", currentUser.patientId!))
      .collect();

    return reports.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },
});

export const getPatientReports = query({
  args: { patientId: v.string() },
  handler: async (ctx, args) => {
    const currentUser = await getCurrentUser(ctx);
    if (!currentUser) {
      throw new Error("Not authenticated");
    }

    if (currentUser.role !== "doctor" && currentUser.role !== "pharmacy") {
      throw new Error("Unauthorized");
    }

    const reports = await ctx.db
      .query("medicalReports")
      .withIndex("by_patientId", (q) => q.eq("patientId", args.patientId))
      .collect();

    return reports.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },
});

export const addReport = mutation({
  args: {
    patientId: v.string(),
    reportType: v.string(),
    title: v.string(),
    description: v.string(),
    fileUrl: v.optional(v.string()),
    date: v.string(),
    fileId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const currentUser = await getCurrentUser(ctx);
    if (!currentUser) {
      throw new Error("Not authenticated");
    }

    // Ensure we never pass null to a field expecting string | undefined
    let fileUrl: string | undefined = args.fileUrl;
    if (!fileUrl && args.fileId) {
      const url = await ctx.storage.getUrl(args.fileId);
      if (url) fileUrl = url;
    }

    const reportId = await ctx.db.insert("medicalReports", {
      patientId: args.patientId,
      reportType: args.reportType,
      title: args.title,
      description: args.description,
      fileUrl, // use sanitized string | undefined
      uploadedBy: currentUser._id,
      uploadedByRole: currentUser.role!,
      date: args.date,
    });

    return reportId;
  },
});

export const generateUploadUrl = action({
  args: {},
  handler: async (ctx) => {
    const url = await ctx.storage.generateUploadUrl();
    return url;
  },
});