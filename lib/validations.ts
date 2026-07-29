import { z } from "zod";

// Loan Application Validation Schema (Multi-Step)
export const loanApplicationSchema = z.object({
  applicantName: z.string().min(2, "Full legal name is required (min 2 chars)"),
  email: z.string().email("Valid email address is required"),
  phone: z.string().min(10, "Valid 10-digit phone number required"),
  ssnLast4: z
    .string()
    .length(4, "Must be exactly 4 digits")
    .regex(/^\d+$/, "SSN must contain digits only"),
  annualIncome: z
    .number({ invalid_type_error: "Annual income must be a number" })
    .min(10000, "Minimum income threshold is $10,000"),
  employmentStatus: z.enum(["EMPLOYED", "SELF_EMPLOYED", "RETIRED", "OTHER"], {
    required_error: "Employment status is required",
  }),
  requestedAmount: z
    .number({ invalid_type_error: "Amount must be a number" })
    .min(500, "Minimum loan amount is $500")
    .max(15000, "Maximum loan amount is $15,000"),
  termMonths: z.number().refine((val) => [12, 18, 24].includes(val), {
    message: "Term must be 12, 18, or 24 months",
  }),
  paymentFrequency: z
    .enum(["weekly", "bi-weekly", "monthly", "WEEKLY", "BIWEEKLY", "MONTHLY"])
    .default("monthly"),
  repairDetails: z.string().optional(),
});

export type LoanApplicationInput = z.infer<typeof loanApplicationSchema>;

// Payment Submission Validation Schema
export const paymentSchema = z.object({
  loanId: z.string().min(1, "Loan ID required"),
  userId: z.string().min(1, "User ID required"),
  scheduleId: z.string().optional(),
  amount: z
    .number({ invalid_type_error: "Payment amount must be a number" })
    .min(1, "Minimum payment amount is $1.00"),
  paymentMethod: z.enum(["ACH", "CREDIT_CARD", "APPLE_PAY", "VENMO"], {
    required_error: "Payment method is required",
  }),
});

export type PaymentInput = z.infer<typeof paymentSchema>;

// Transmission Shop Appointment Schema
export const appointmentSchema = z.object({
  customerName: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(10, "Phone number is required"),
  shopLocation: z.string().min(1, "Please select a transmission shop location"),
  serviceType: z.enum(["DIAGNOSTIC", "FLUID_CHANGE", "REBUILD", "CLUTCH", "OTHER"], {
    required_error: "Service type is required",
  }),
  preferredDate: z.string().min(1, "Preferred date is required"),
  preferredTime: z.string().min(1, "Preferred time is required"),
  notes: z.string().optional(),
});

export type AppointmentInput = z.infer<typeof appointmentSchema>;

// Admin Decision Schema
export const adminDecisionSchema = z.object({
  applicationId: z.string().min(1, "Application ID required"),
  status: z.enum(["APPROVED", "DENIED", "REJECTED"]),
  decisionNotes: z.string().optional(),
  interestRate: z.number().min(0).max(36).optional(),
  frequency: z
    .enum(["weekly", "bi-weekly", "monthly", "WEEKLY", "BIWEEKLY", "MONTHLY"])
    .optional(),
});

export type AdminDecisionInput = z.infer<typeof adminDecisionSchema>;

// User Login Schema
export const loginSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginInput = z.infer<typeof loginSchema>;
