import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Generate a permanent unique patient ID after Aadhaar verification.
 * Format: PAT + last4(aadhaar) + 6 random digits (e.g., PAT1234567890)
 */
async function generateUniquePatientId(ctx: any, aadhaarNumber?: string) {
  const last4 = aadhaarNumber?.slice(-4) ?? Math.floor(1000 + Math.random() * 9000).toString();
  const randomDigits = () => Math.floor(100000 + Math.random() * 900000).toString();

  for (let i = 0; i < 5; i++) {
    const candidate = `PAT${last4}${randomDigits()}`;
    const existing = await ctx.db
      .query("users")
      .withIndex("by_patientId", (q: any) => q.eq("patientId", candidate))
      .unique();

    if (!existing) {
      return candidate;
    }
  }

  throw new Error("Failed to generate a unique patient ID. Please try again.");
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

    const patch: any = {
      aadhaarVerified: true,
      aadhaarOtpCode: undefined,
      aadhaarOtpExpiresAt: undefined,
    };

    // Assign a permanent patientId if missing, right after successful Aadhaar verification
    if (!user.patientId) {
      const newPatientId = await generateUniquePatientId(ctx, user.aadhaarNumber);
      patch.patientId = newPatientId;
    }

    await ctx.db.patch(userId, patch);

    return { success: true, patientId: patch.patientId ?? user.patientId };
  },
});