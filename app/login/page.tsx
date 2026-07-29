"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { demoLogin } from "@/lib/actions";
import { UserCheck, CreditCard, ShieldCheck, Lock, ArrowRight, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function handleQuickLogin(email: string, targetPath: string) {
    setLoading(email);
    const res = await demoLogin(email);
    setLoading(null);
    if (res.success) {
      router.push(targetPath);
    }
  }

  return (
    <div className="min-h-screen bg-[#080D1A] text-slate-100 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 py-16">
        <div className="max-w-md w-full bg-[#0F172A] border border-slate-800 rounded-2xl p-8 shadow-2xl space-y-6 text-white text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>

          <div>
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest block mb-1">
              Fintech Platform Access
            </span>
            <h1 className="text-2xl font-extrabold text-white">Demo Account Switcher</h1>
            <p className="text-slate-400 text-xs mt-1">
              Select a pre-seeded account role to explore customer financing or loan officer underwriting.
            </p>
          </div>

          <div className="space-y-4 pt-2">
            {/* Customer Account Button */}
            <button
              onClick={() => handleQuickLogin("john.doe@example.com", "/dashboard")}
              disabled={loading !== null}
              className="w-full p-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/50 rounded-xl text-left transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Customer Portal</h4>
                  <p className="text-xs text-slate-400">Marcus Vance (john.doe@example.com)</p>
                </div>
              </div>

              {loading === "john.doe@example.com" ? (
                <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
              ) : (
                <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
              )}
            </button>

            {/* Admin / Loan Officer Account Button */}
            <button
              onClick={() => handleQuickLogin("admin@transmissionfinance.com", "/admin")}
              disabled={loading !== null}
              className="w-full p-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/50 rounded-xl text-left transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Admin Underwriter Portal</h4>
                  <p className="text-xs text-slate-400">Sarah Jenkins (admin@transmissionfinance.com)</p>
                </div>
              </div>

              {loading === "admin@transmissionfinance.com" ? (
                <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
              ) : (
                <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
              )}
            </button>
          </div>

          <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Encrypted with OWASP bcrypt & Prisma ORM</span>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
