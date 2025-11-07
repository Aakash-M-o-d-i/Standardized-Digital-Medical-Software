import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export const requestOtp = mutation({
  args: {
    aadhaarNumber: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const user = await ctx.db.get(userId);
    if (!user) throw new Error("User not found");

    if (user.role !== "patient") {
      throw new Error("Only patients can link Aadhaar");
    }

    // Simple Aadhaar format validation: 12 digits
    const isValid = /^[0-9]{12}$/.test(args.aadhaarNumber);
    if (!isValid) {
      throw new Error("Aadhaar number must be 12 digits");
    }

    const code = generateOtp();
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes

    await ctx.db.patch(userId, {
      aadhaarNumber: args.aadhaarNumber,
      aadhaarOtpCode: code,
      aadhaarOtpExpiresAt: expiresAt,
      aadhaarVerified: false,
    });

    // In production, send SMS to Aadhaar-registered mobile.
    // For development, return the OTP so testers can verify.
    return { success: true, code };
  },
});

export const verifyOtp = mutation({
  args: {
    otp: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const user = await ctx.db.get(userId);
    if (!user) throw new Error("User not found");

    if (user.role !== "patient") {
      throw new Error("Only patients can verify Aadhaar");
    }

    if (!user.aadhaarOtpCode || !user.aadhaarOtpExpiresAt) {
      throw new Error("No OTP in progress");
    }

    if (Date.now() > user.aadhaarOtpExpiresAt) {
      throw new Error("OTP has expired");
    }

    if (args.otp !== user.aadhaarOtpCode) {
      throw new Error("Invalid OTP");
    }

    await ctx.db.patch(userId, {
      aadhaarVerified: true,
      aadhaarOtpCode: undefined,
      aadhaarOtpExpiresAt: undefined,
    });

    return { success: true };
  },
});
