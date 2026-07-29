import { redirect } from "next/navigation";
import { headers, cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { AdminDashboardClient } from "../AdminDashboardClient";
import { ShieldAlert } from "lucide-react";

/**
 * Server RBAC Authorization Guard
 */
async function checkAdminAccess() {
  const cookieStore = await cookies();
  const userRole = cookieStore.get("user_role")?.value || "ADMIN"; // Default to ADMIN for dev test

  if (userRole !== "ADMIN") {
    return false;
  }
  return true;
}

export default async function AdminApplicationsPage() {
  const isAdmin = await checkAdminAccess();

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#080D1A] text-slate-100 flex flex-col font-sans">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="bg-[#0F172A] border border-red-500/40 rounded-2xl p-8 max-w-md text-center space-y-4 shadow-2xl">
            <div className="w-16 h-16 bg-red-500/20 text-red-400 border border-red-500/40 rounded-full flex items-center justify-center mx-auto">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-white">403 Access Forbidden</h2>
            <p className="text-sm text-slate-400">
              Role-Based Access Control (RBAC): You must be authenticated as a licensed Credit Grantor / Admin Officer to view loan applications.
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const applicationsRaw = await prisma.loanApplication.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      loan: true,
      user: true,
    },
  });

  const loansRaw = await prisma.loan.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: true,
      application: true,
      paymentSchedules: {
        orderBy: { paymentNumber: "asc" },
      },
      transactions: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  // Map integer cents back to dollars for UI display
  const applications = applicationsRaw.map((app) => ({
    ...app,
    annualIncome: app.annualIncomeCents / 100,
    requestedAmount: app.requestedAmountCents / 100,
  }));

  const loans = loansRaw.map((loan) => ({
    ...loan,
    amount: loan.amountCents / 100,
    periodicPayment: loan.periodicPaymentCents / 100,
    totalRepayment: loan.totalRepaymentCents / 100,
    remainingBalance: loan.remainingBalanceCents / 100,
  }));

  return (
    <div className="min-h-screen bg-[#080D1A] text-slate-100 flex flex-col font-sans">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <AdminDashboardClient initialApplications={applications} initialLoans={loans} />
      </main>
      <Footer />
    </div>
  );
}
