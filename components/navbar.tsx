"use client";

import Link from "next/link";
import { useState } from "react";
import { Wrench, Calculator, ShieldCheck, UserCheck, Menu, X, CreditCard, Calendar } from "lucide-react";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[#0F172A]/95 backdrop-blur-md border-b border-slate-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-500 to-emerald-600 flex items-center justify-center shadow-emerald text-slate-950 font-bold text-xl group-hover:scale-105 transition-transform">
              <Wrench className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <span className="font-bold text-xl tracking-tight text-white block">
                Trans<span className="text-emerald-500">Pay</span>
              </span>
              <span className="text-[10px] text-slate-400 font-medium tracking-widest uppercase block -mt-1">
                Transmission Shop Financing
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link
              href="/#calculator"
              className="text-sm font-medium text-slate-300 hover:text-emerald-400 transition-colors flex items-center gap-2"
            >
              <Calculator className="w-4 h-4 text-emerald-500" />
              Loan Calculator
            </Link>

            <Link
              href="/apply"
              className="text-sm font-medium text-slate-300 hover:text-emerald-400 transition-colors flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Pre-Approval
            </Link>

            <Link
              href="/#appointment"
              className="text-sm font-medium text-slate-300 hover:text-emerald-400 transition-colors flex items-center gap-2"
            >
              <Calendar className="w-4 h-4 text-emerald-500" />
              Book Repair
            </Link>

            <div className="h-5 w-px bg-slate-800" />

            <Link
              href="/dashboard"
              className="text-sm font-medium text-slate-300 hover:text-white transition-colors flex items-center gap-1.5"
            >
              <CreditCard className="w-4 h-4 text-slate-400" />
              Customer Portal
            </Link>

            <Link
              href="/admin"
              className="text-sm font-medium text-slate-300 hover:text-white transition-colors flex items-center gap-1.5"
            >
              <UserCheck className="w-4 h-4 text-slate-400" />
              Admin Portal
            </Link>

            <Link
              href="/apply"
              className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-5 py-2.5 rounded-lg text-sm transition-all shadow-emerald hover:shadow-lg"
            >
              Apply in 2 Mins
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-300 hover:text-white p-2 rounded-lg"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden bg-[#0F172A] border-b border-slate-800 px-4 pt-2 pb-6 space-y-3">
          <Link
            href="/#calculator"
            onClick={() => setIsOpen(false)}
            className="block text-slate-300 hover:text-emerald-400 py-2 text-base font-medium"
          >
            Loan Calculator
          </Link>
          <Link
            href="/apply"
            onClick={() => setIsOpen(false)}
            className="block text-slate-300 hover:text-emerald-400 py-2 text-base font-medium"
          >
            Pre-Approval Application
          </Link>
          <Link
            href="/dashboard"
            onClick={() => setIsOpen(false)}
            className="block text-slate-300 hover:text-emerald-400 py-2 text-base font-medium"
          >
            Customer Account Portal
          </Link>
          <Link
            href="/admin"
            onClick={() => setIsOpen(false)}
            className="block text-slate-300 hover:text-emerald-400 py-2 text-base font-medium"
          >
            Admin Dashboard
          </Link>
          <div className="pt-2">
            <Link
              href="/apply"
              onClick={() => setIsOpen(false)}
              className="block w-full text-center bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-4 py-3 rounded-lg text-base"
            >
              Apply Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
