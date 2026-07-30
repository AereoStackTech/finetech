"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  calculateAmortizationSchedule,
  normalizeFrequency,
  PaymentFrequencyInput,
} from "@/lib/financial/amortization";
import {
  loanApplicationSchema,
  paymentSchema,
  appointmentSchema,
  adminDecisionSchema,
} from "@/lib/validations";
import bcrypt from "bcryptjs";

export type PaymentMethod = "ACH" | "CREDIT_CARD" | "APPLE_PAY" | "VENMO";

/**
 * Submit a new loan pre-approval application
 */
export async function submitLoanApplication(formData: Record<string, any>) {
  try {
    const validated = loanApplicationSchema.parse({
      ...formData,
      annualIncome: Number(formData.annualIncome),
      requestedAmount: Number(formData.requestedAmount),
      termMonths: Number(formData.termMonths),
      paymentFrequency: formData.paymentFrequency || "monthly",
    });

    const normFreq = normalizeFrequency(validated.paymentFrequency);

    // Find existing user by email or create customer user account
    let user = await prisma.user.findUnique({
      where: { email: validated.email },
    });

    if (!user) {
      const defaultPassword = await bcrypt.hash("Password123!", 10);
      user = await prisma.user.create({
        data: {
          name: validated.applicantName,
          email: validated.email,
          phone: validated.phone,
          password: defaultPassword,
          role: "CUSTOMER",
        },
      });
    }

    const requestedAmountCents = Math.round(validated.requestedAmount * 100);
    const annualIncomeCents = Math.round(validated.annualIncome * 100);

    // Instant pre-approval heuristic: annual income >= 3x requested amount
    const isInstantApproved = validated.annualIncome >= validated.requestedAmount * 3;
    const initialStatus = isInstantApproved ? "APPROVED" : "PENDING";
    const decisionNotes = isInstantApproved
      ? "Auto-approved based on income verification."
      : "Pending manual loan officer review.";

    const application = await prisma.loanApplication.create({
      data: {
        userId: user.id,
        applicantName: validated.applicantName,
        email: validated.email,
        phone: validated.phone,
        ssnLast4: validated.ssnLast4,
        annualIncomeCents,
        employmentStatus: validated.employmentStatus,
        requestedAmountCents,
        termMonths: validated.termMonths,
        paymentFrequency: normFreq,
        repairDetails: validated.repairDetails || "Automotive Transmission Repair",
        status: initialStatus,
        decisionNotes,
      },
    });

    // If instant approved, generate Loan & PaymentSchedule records automatically
    if (isInstantApproved) {
      await generateLoanAndSchedules({
        applicationId: application.id,
        userId: user.id,
        principalDollars: validated.requestedAmount,
        termMonths: validated.termMonths,
        paymentFrequency: normFreq,
        annualInterestRate: 14.99,
      });
    }

    revalidatePath("/admin");
    revalidatePath("/admin/applications");
    revalidatePath("/dashboard");

    return {
      success: true,
      applicationId: application.id,
      status: initialStatus,
      message: isInstantApproved
        ? "Congratulations! Your transmission loan pre-approval is instantly APPROVED."
        : "Your pre-approval application has been submitted successfully and is under review.",
    };
  } catch (err: any) {
    console.error("Error submitting loan application:", err);
    return {
      success: false,
      error: err.errors ? err.errors[0].message : err.message || "Failed to submit application",
    };
  }
}

/**
 * Internal helper to generate Loan and PaymentSchedule records
 */
async function generateLoanAndSchedules({
  applicationId,
  userId,
  principalDollars,
  termMonths,
  paymentFrequency,
  annualInterestRate = 14.99,
}: {
  applicationId: string;
  userId: string;
  principalDollars: number;
  termMonths: number;
  paymentFrequency: PaymentFrequencyInput;
  annualInterestRate?: number;
}) {
  const normFreq = normalizeFrequency(paymentFrequency);

  // Compute exact Decimal amortization schedule
  const amortization = calculateAmortizationSchedule({
    principal: principalDollars,
    termMonths,
    paymentFrequency: normFreq,
    annualInterestRate,
  });

  const firstDueDate = amortization.schedule[0]
    ? new Date(amortization.schedule[0].dueDate)
    : new Date();

  // Create Loan record
  const loan = await prisma.loan.create({
    data: {
      applicationId,
      userId,
      amountCents: amortization.principalCents,
      annualInterestRate: amortization.annualInterestRate,
      termMonths: amortization.termMonths,
      paymentFrequency: normFreq,
      periodicPaymentCents: amortization.periodicPaymentCents,
      totalRepaymentCents: amortization.totalRepaymentCents,
      remainingBalanceCents: amortization.totalRepaymentCents,
      status: "ACTIVE",
      nextDueDate: firstDueDate,
    },
  });

  // Batch insert all PaymentSchedule records
  const scheduleData = amortization.schedule.map((item) => ({
    loanId: loan.id,
    paymentNumber: item.paymentNumber,
    dueDate: new Date(item.dueDate),
    expectedAmountCents: item.totalPaymentCents,
    principalCents: item.principalCents,
    interestCents: item.interestCents,
    remainingBalanceCents: item.remainingBalanceCents,
    status: "PENDING",
  }));

  await prisma.paymentSchedule.createMany({
    data: scheduleData,
  });

  return loan;
}

/**
 * Admin Action: Approve or Deny a Loan Application
 * Upon approval, generates the Loan and PaymentSchedule database records.
 */
export async function updateLoanApplicationStatus(input: {
  applicationId: string;
  status: "APPROVED" | "DENIED" | "REJECTED";
  decisionNotes?: string;
  interestRate?: number;
  frequency?: PaymentFrequencyInput;
}) {
  try {
    const validated = adminDecisionSchema.parse(input);
    const targetStatus = validated.status === "REJECTED" ? "DENIED" : validated.status;

    const application = await prisma.loanApplication.findUnique({
      where: { id: validated.applicationId },
      include: { user: true, loan: true },
    });

    if (!application) {
      return { success: false, error: "Loan application not found" };
    }

    // Update LoanApplication record status
    await prisma.loanApplication.update({
      where: { id: validated.applicationId },
      data: {
        status: targetStatus,
        decisionNotes: validated.decisionNotes || `Application ${targetStatus.toLowerCase()} by admin reviewer.`,
      },
    });

    // If APPROVED and no loan exists yet, create Loan & PaymentSchedules
    if (targetStatus === "APPROVED" && !application.loan) {
      let userId = application.userId;
      if (!userId) {
        const newUser = await prisma.user.create({
          data: {
            name: application.applicantName,
            email: application.email,
            phone: application.phone,
            password: await bcrypt.hash("Password123!", 10),
            role: "CUSTOMER",
          },
        });
        userId = newUser.id;
      }

      const rate = validated.interestRate || 14.99;
      const freq = (validated.frequency || application.paymentFrequency || "monthly") as PaymentFrequencyInput;
      const principalDollars = application.requestedAmountCents / 100;

      await generateLoanAndSchedules({
        applicationId: application.id,
        userId,
        principalDollars,
        termMonths: application.termMonths,
        paymentFrequency: freq,
        annualInterestRate: rate,
      });
    }

    revalidatePath("/admin");
    revalidatePath("/admin/applications");
    revalidatePath("/dashboard");

    return {
      success: true,
      message: `Application ${targetStatus.toLowerCase()} successfully.`,
    };
  } catch (err: any) {
    console.error("Admin decision error:", err);
    return {
      success: false,
      error: err.message || "Failed to process application decision",
    };
  }
}

/**
 * Process a customer loan payment transaction
 */
export async function submitPayment(input: {
  loanId: string;
  userId: string;
  scheduleId?: string;
  amount: number;
  paymentMethod: PaymentMethod;
}) {
  try {
    const validated = paymentSchema.parse({
      ...input,
      amount: Number(input.amount),
    });

    const loan = await prisma.loan.findUnique({
      where: { id: validated.loanId },
      include: { paymentSchedules: { orderBy: { paymentNumber: "asc" } } },
    });

    if (!loan) {
      return { success: false, error: "Loan not found" };
    }

    if (loan.remainingBalanceCents <= 0) {
      return { success: false, error: "Loan is already paid in full" };
    }

    const baseAmountCents = Math.round(validated.amount * 100);
    const isAch = validated.paymentMethod === "ACH";
    const surchargeRate = isAch ? 0 : 0.03;
    const surchargeAmountCents = Math.round(baseAmountCents * surchargeRate);
    const totalPaidCents = baseAmountCents + surchargeAmountCents;

    const transactionRef = `TXN-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

    const transaction = await prisma.transaction.create({
      data: {
        loanId: validated.loanId,
        userId: validated.userId,
        scheduleId: validated.scheduleId || null,
        amountCents: baseAmountCents,
        paymentMethod: validated.paymentMethod,
        isAch,
        surchargeAmountCents,
        totalPaidCents,
        status: "COMPLETED",
        transactionRef,
      },
    });

    // Mark matching schedule item as PAID if applicable
    if (validated.scheduleId) {
      await prisma.paymentSchedule.update({
        where: { id: validated.scheduleId },
        data: { status: "PAID", paidAt: new Date() },
      });
    }

    // Update remaining loan balance & status
    const newBalanceCents = Math.max(0, loan.remainingBalanceCents - baseAmountCents);
    const newStatus = newBalanceCents === 0 ? "PAID_OFF" : "ACTIVE";

    // Find next unpaid schedule
    const nextSchedule = loan.paymentSchedules.find(
      (s) => s.id !== validated.scheduleId && s.status === "PENDING"
    );

    await prisma.loan.update({
      where: { id: validated.loanId },
      data: {
        remainingBalanceCents: newBalanceCents,
        status: newStatus,
        nextDueDate: nextSchedule ? nextSchedule.dueDate : loan.nextDueDate,
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/admin");
    revalidatePath("/admin/applications");

    return {
      success: true,
      transactionRef,
      totalPaidDollars: totalPaidCents / 100,
      remainingBalanceDollars: newBalanceCents / 100,
      message: `Payment of $${(totalPaidCents / 100).toFixed(
        2
      )} processed successfully (${isAch ? "No ACH fee" : "Includes 3% fee"}).`,
    };
  } catch (err: any) {
    console.error("Payment error:", err);
    return { success: false, error: err.message || "Payment processing failed" };
  }
}

/**
 * Schedule transmission shop repair appointment
 */
export async function createAppointment(formData: Record<string, any>) {
  try {
    const validated = appointmentSchema.parse(formData);

    const user = await prisma.user.findUnique({
      where: { email: validated.email },
    });

    const appointment = await prisma.appointment.create({
      data: {
        userId: user?.id || null,
        customerName: validated.customerName,
        email: validated.email,
        phone: validated.phone,
        shopLocation: validated.shopLocation,
        serviceType: validated.serviceType,
        preferredDate: validated.preferredDate,
        preferredTime: validated.preferredTime,
        notes: validated.notes || "Transmission shop repair appointment",
        status: "SCHEDULED",
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/admin");

    return {
      success: true,
      appointmentId: appointment.id,
      message: `Appointment booked at ${validated.shopLocation} for ${validated.preferredDate} at ${validated.preferredTime}.`,
    };
  } catch (err: any) {
    console.error("Appointment creation error:", err);
    return { success: false, error: err.message || "Failed to schedule appointment" };
  }
}

export async function demoLogin(email: string) {
  try {
    if (process.env.NODE_ENV === "production") return { success: false, error: "Demo login is disabled in production" };
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return { success: false, error: "User not found" };
    return { success: true, message: "Logged in successfully", role: user.role };
  } catch (error) {
    return { success: false, error: "Login failed" };
  }
}
