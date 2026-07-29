import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database with demo data...");

  // Clean existing data
  await prisma.payment.deleteMany();
  await prisma.loan.deleteMany();
  await prisma.loanApplication.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash("Password123!", 10);

  // 1. Create Admin Account
  const admin = await prisma.user.create({
    data: {
      name: "Sarah Jenkins (Loan Officer)",
      email: "admin@transmissionfinance.com",
      password: hashedPassword,
      role: "ADMIN",
      phone: "(555) 019-2831",
    },
  });

  // 2. Create Demo Customer Account
  const customer = await prisma.user.create({
    data: {
      name: "Marcus Vance",
      email: "john.doe@example.com",
      password: hashedPassword,
      role: "CUSTOMER",
      phone: "(555) 839-2019",
    },
  });

  // 3. Create Approved Loan Application for Customer
  const app1 = await prisma.loanApplication.create({
    data: {
      userId: customer.id,
      applicantName: customer.name,
      email: customer.email,
      phone: customer.phone!,
      ssnLast4: "4821",
      annualIncome: 65000,
      employmentStatus: "EMPLOYED",
      requestedAmount: 3200,
      termMonths: 18,
      repairDetails: "Full Transmission Rebuild & Torque Converter Replacement - 2018 Ford F-150",
      status: "APPROVED",
      decisionNotes: "Approved by Admin. Proof of income verified.",
    },
  });

  // 4. Create Active Loan for Customer ($3,200 repair, 18 months, Biweekly)
  // Periodic payment ~$98.42, total repayment ~$3,838.38
  const nextDueDate = new Date();
  nextDueDate.setDate(nextDueDate.getDate() + 14);

  const loan1 = await prisma.loan.create({
    data: {
      applicationId: app1.id,
      userId: customer.id,
      amount: 3200,
      interestRate: 14.99,
      termMonths: 18,
      frequency: "BIWEEKLY",
      periodicPayment: 98.42,
      totalRepayment: 3838.38,
      remainingBalance: 3444.70, // 4 payments already made
      status: "ACTIVE",
      nextDueDate,
    },
  });

  // 5. Seed Payment Transaction History for Loan 1
  await prisma.payment.createMany({
    data: [
      {
        loanId: loan1.id,
        userId: customer.id,
        amount: 98.42,
        paymentMethod: "ACH",
        isAch: true,
        surchargeAmount: 0.0,
        totalPaid: 98.42,
        status: "COMPLETED",
        transactionRef: "TXN-ACH-884102",
        createdAt: new Date(Date.now() - 42 * 24 * 60 * 60 * 1000),
      },
      {
        loanId: loan1.id,
        userId: customer.id,
        amount: 98.42,
        paymentMethod: "CREDIT_CARD",
        isAch: false,
        surchargeAmount: 2.95, // 3% fee
        totalPaid: 101.37,
        status: "COMPLETED",
        transactionRef: "TXN-CC-992014",
        createdAt: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000),
      },
      {
        loanId: loan1.id,
        userId: customer.id,
        amount: 98.42,
        paymentMethod: "APPLE_PAY",
        isAch: false,
        surchargeAmount: 2.95, // 3% fee
        totalPaid: 101.37,
        status: "COMPLETED",
        transactionRef: "TXN-AP-110293",
        createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
      },
      {
        loanId: loan1.id,
        userId: customer.id,
        amount: 98.42,
        paymentMethod: "ACH",
        isAch: true,
        surchargeAmount: 0.0,
        totalPaid: 98.42,
        status: "COMPLETED",
        transactionRef: "TXN-ACH-339201",
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
    ],
  });

  // 6. Create Pending Loan Applications for Admin Review
  await prisma.loanApplication.create({
    data: {
      applicantName: "Elena Rostova",
      email: "elena.r@example.com",
      phone: "(555) 482-9912",
      ssnLast4: "9102",
      annualIncome: 52000,
      employmentStatus: "EMPLOYED",
      requestedAmount: 4500,
      termMonths: 24,
      repairDetails: "CVT Transmission Replacement & Clutch Fluid Flush - 2019 Nissan Altima",
      status: "PENDING",
      decisionNotes: "Awaiting loan officer evaluation.",
    },
  });

  await prisma.loanApplication.create({
    data: {
      applicantName: "David Miller",
      email: "dmiller@example.com",
      phone: "(555) 771-0023",
      ssnLast4: "1549",
      annualIncome: 48000,
      employmentStatus: "SELF_EMPLOYED",
      requestedAmount: 2100,
      termMonths: 12,
      repairDetails: "Heavy Duty Torque Converter Repair - 2016 Chevrolet Silverado",
      status: "PENDING",
      decisionNotes: "Reviewing proof of self-employed revenue.",
    },
  });

  // 7. Seed Transmission Shop Appointments
  await prisma.appointment.createMany({
    data: [
      {
        userId: customer.id,
        customerName: customer.name,
        email: customer.email,
        phone: customer.phone!,
        shopLocation: "Apex Transmission Specialists - Downtown Main St",
        serviceType: "REBUILD",
        preferredDate: "2026-07-28",
        preferredTime: "09:00 AM",
        status: "SCHEDULED",
        notes: "Vehicle dropping off at 8:30 AM for complete rebuild.",
      },
      {
        customerName: "Robert Chen",
        email: "rchen@example.com",
        phone: "(555) 301-4491",
        shopLocation: "Apex Transmission Specialists - Westside Hub",
        serviceType: "DIAGNOSTIC",
        preferredDate: "2026-07-29",
        preferredTime: "02:00 PM",
        status: "SCHEDULED",
        notes: "Slipping gear between 2nd and 3rd gear.",
      },
    ],
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
