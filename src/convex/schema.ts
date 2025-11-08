import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";

// User roles for the medical system
export const ROLES = {
  PATIENT: "patient",
  DOCTOR: "doctor",
  PHARMACY: "pharmacy",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.PATIENT),
  v.literal(ROLES.DOCTOR),
  v.literal(ROLES.PHARMACY),
);
export type Role = Infer<typeof roleValidator>;

const schema = defineSchema(
  {
    ...authTables,

    users: defineTable({
      name: v.optional(v.string()),
      image: v.optional(v.string()),
      email: v.optional(v.string()),
      emailVerificationTime: v.optional(v.number()),
      isAnonymous: v.optional(v.boolean()),
      role: v.optional(roleValidator),
      
      // Patient-specific fields
      patientId: v.optional(v.string()),
      dateOfBirth: v.optional(v.string()),
      bloodGroup: v.optional(v.string()),
      allergies: v.optional(v.array(v.string())),
      emergencyContact: v.optional(v.string()),

      // Aadhaar verification (added)
      aadhaarNumber: v.optional(v.string()),
      aadhaarVerified: v.optional(v.boolean()),
      aadhaarOtpCode: v.optional(v.string()),
      aadhaarOtpExpiresAt: v.optional(v.number()),
      
      // Doctor-specific fields
      specialization: v.optional(v.string()),
      licenseNumber: v.optional(v.string()),
      
      // Pharmacy-specific fields
      pharmacyName: v.optional(v.string()),
      pharmacyLicense: v.optional(v.string()),
    })
      .index("email", ["email"])
      .index("by_patientId", ["patientId"])
      .index("by_role", ["role"]),

    medicalReports: defineTable({
      patientId: v.string(),
      reportType: v.string(),
      title: v.string(),
      description: v.string(),
      fileUrl: v.optional(v.string()),
      uploadedBy: v.id("users"),
      uploadedByRole: roleValidator,
      date: v.string(),
    })
      .index("by_patientId", ["patientId"])
      .index("by_uploadedBy", ["uploadedBy"]),

    prescriptions: defineTable({
      patientId: v.string(),
      doctorId: v.id("users"),
      doctorName: v.string(),
      medications: v.array(v.object({
        name: v.string(),
        dosage: v.string(),
        frequency: v.string(),
        duration: v.string(),
      })),
      diagnosis: v.string(),
      notes: v.optional(v.string()),
      status: v.union(
        v.literal("pending"),
        v.literal("dispensed"),
        v.literal("cancelled")
      ),
      dispensedBy: v.optional(v.id("users")),
      dispensedAt: v.optional(v.number()),
      issuedDate: v.string(),
    })
      .index("by_patientId", ["patientId"])
      .index("by_doctorId", ["doctorId"])
      .index("by_status", ["status"]),
  },
  {
    schemaValidation: false,
  },
);

export default schema;