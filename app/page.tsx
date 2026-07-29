"use client";

import { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { LoanCalculator } from "@/components/calculator/LoanCalculator";
import { BookAppointmentModal } from "@/components/appointments/BookAppointmentModal";
import {
  Wrench,
  ShieldCheck,
  Zap,
  CreditCard,
  CheckCircle2,
  Calendar,
  ArrowRight,
  Sparkles,
  Lock,
  Cog,
  FileCheck2,
  Building2,
} from "lucide-react";

export default function LandingPage() {
  const [isAppointmentOpen, setIsAppointmentOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#080D1A] text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-28 overflow-hidden">
          {/* Glowing Backdrops */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute top-10 right-10 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-3xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold tracking-wide uppercase">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Licensed Transmission Shop Financing Platform
              </div>

              <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
                Don't Let Transmission Repairs <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200">Stop Your Drive</span>
              </h1>

              <p className="text-slate-300 text-base sm:text-xl leading-relaxed font-normal">
                Replace costly credit card fees with structured <strong>12, 18, or 24-month installment loans</strong>. Instant pre-approval with zero credit score impact.
              </p>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/apply"
                  className="w-full sm:w-auto px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold rounded-xl text-base transition-all shadow-emerald flex items-center justify-center gap-2 group"
                >
                  <span>Apply for Pre-Approval Now</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>

                <button
                  type="button"
                  onClick={() => setIsAppointmentOpen(true)}
                  className="w-full sm:w-auto px-8 py-4 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-bold rounded-xl text-base transition-all flex items-center justify-center gap-2"
                >
                  <Calendar className="w-5 h-5 text-emerald-400" />
                  Schedule Shop Visit
                </button>
              </div>

              {/* Trust Pill Highlights */}
              <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-slate-400 border-t border-slate-800/80">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Instant Soft Credit Check
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-emerald-400" /> 0% ACH Draft Surcharge
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-emerald-400" /> 256-Bit SSL Encrypted
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Loan Calculator Section */}
        <section className="py-12 bg-slate-950/60 border-y border-slate-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <LoanCalculator />
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-20 bg-[#080D1A]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
              <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Simple 3-Step Financing Process
              </h2>
              <p className="text-slate-400 text-sm">
                Get approved before you drop your vehicle off at the transmission shop.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Step 1 */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 space-y-4 relative group hover:border-emerald-500/50 transition-all">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-extrabold text-xl">
                  1
                </div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <FileCheck2 className="w-5 h-5 text-emerald-400" /> Complete 2-Min Application
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Fill out basic contact, income, and transmission repair cost information. Instant soft credit check with no impact on your credit score.
                </p>
              </div>

              {/* Step 2 */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 space-y-4 relative group hover:border-emerald-500/50 transition-all">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-extrabold text-xl">
                  2
                </div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-emerald-400" /> Select Term & Shop
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Choose your installment timeline (12, 18, or 24 months) and schedule your vehicle drop-off at any certified partner transmission repair center.
                </p>
              </div>

              {/* Step 3 */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 space-y-4 relative group hover:border-emerald-500/50 transition-all">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-extrabold text-xl">
                  3
                </div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-emerald-400" /> Easy Automated Payments
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Enjoy hassle-free automatic ACH bank drafts with 0% fee, or pay on your customer dashboard using Apple Pay or Venmo (3% surcharge).
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Service Coverage Section */}
        <section className="py-20 bg-slate-950/80 border-t border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
              <div>
                <span className="text-xs font-bold text-emerald-400 tracking-wider uppercase block mb-1">
                  Full Transmission Coverage
                </span>
                <h2 className="text-3xl font-bold text-white">What Repairs Are Eligible for Financing?</h2>
              </div>
              <button
                type="button"
                onClick={() => setIsAppointmentOpen(true)}
                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-sm transition-all shadow-emerald flex items-center gap-2 shrink-0"
              >
                <Wrench className="w-4 h-4" /> Schedule Diagnostic Appointment
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  title: "Full Transmission Rebuilds",
                  desc: "Complete tear down, master overhaul kit, gaskets, bands, and torque converter.",
                  icon: Cog,
                },
                {
                  title: "CVT Transmission Swap",
                  desc: "Continuously Variable Transmission assembly replacement with OEM warranty.",
                  icon: Wrench,
                },
                {
                  title: "Clutch & Flywheel Repair",
                  desc: "Manual transmission clutch kits, pressure plates, and flywheel resurfacing.",
                  icon: CheckCircle2,
                },
                {
                  title: "Torque Converter & Solenoids",
                  desc: "Shift solenoid packs, valve body repairs, and heavy-duty torque converters.",
                  icon: Zap,
                },
              ].map((item, idx) => (
                <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-white text-base">{item.title}</h4>
                  <p className="text-slate-400 text-xs leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Book Appointment Modal */}
      <BookAppointmentModal
        isOpen={isAppointmentOpen}
        onClose={() => setIsAppointmentOpen(false)}
      />
    </div>
  );
}
