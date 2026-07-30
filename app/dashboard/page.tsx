import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { CustomerDashboardClient } from "./CustomerDashboardClient";

export default async function CustomerDashboardPage() {
  // Fetch customer with active loans, payments, and appointments
  // Default to demo customer Marcus Vance (john.doe@example.com)
  const user = await prisma.user.findFirst({
    where: { role: "CUSTOMER" },
    include: {
      loans: {
        include: {
          application: true,
          transactions: {
            orderBy: { createdAt: "desc" },
          },
        },
      },
      appointments: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  return (
    <div className="min-h-screen bg-[#080D1A] text-slate-100 flex flex-col font-sans">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <CustomerDashboardClient initialUser={user} />
      </main>
      <Footer />
    </div>
  );
}
