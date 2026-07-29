import Link from "next/link";
import { Wrench, Shield, CheckCircle2, Lock } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#0F172A] text-slate-400 border-t border-slate-800 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          {/* Brand Col */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-bold">
                <Wrench className="w-5 h-5" />
              </div>
              <span className="font-bold text-xl text-white">
                Trans<span className="text-emerald-500">Pay</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Licensed Credit Grantor short-term installment loan provider for automotive transmission repairs, rebuilds, and torque converter service.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
              <Lock className="w-3.5 h-3.5" /> 256-Bit SSL Encrypted & Bank-Grade Security
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 tracking-wider uppercase">Financing Solutions</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/#calculator" className="hover:text-emerald-400 transition-colors">
                  12-Month Installment Plan
                </Link>
              </li>
              <li>
                <Link href="/#calculator" className="hover:text-emerald-400 transition-colors">
                  18-Month Preferred Rate
                </Link>
              </li>
              <li>
                <Link href="/#calculator" className="hover:text-emerald-400 transition-colors">
                  24-Month Extended Financing
                </Link>
              </li>
              <li>
                <Link href="/apply" className="hover:text-emerald-400 transition-colors">
                  Instant Soft Credit Pre-Approval
                </Link>
              </li>
            </ul>
          </div>

          {/* Payment Methods & Surcharges */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 tracking-wider uppercase">Payment Options</h4>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Automated ACH Draft (0% Surcharge)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Credit / Debit Cards (3% Fee)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Apple Pay Integration (3% Fee)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Venmo Direct Pay (3% Fee)</span>
              </li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 tracking-wider uppercase">Shop & Support</h4>
            <p className="text-xs text-slate-400 mb-2">Transmission Shop Partner Portal</p>
            <p className="text-xs text-slate-400 mb-4">Support: support@transmissionfinance.com</p>
            <Link
              href="/login"
              className="inline-block border border-slate-700 bg-slate-900/60 text-slate-200 hover:text-emerald-400 text-xs font-semibold px-4 py-2 rounded-lg transition-colors"
            >
              Demo Quick Account Login &rarr;
            </Link>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>&copy; {new Date().getFullYear()} TransPay Financing LLC. All rights reserved. Equal Housing & Credit Lender.</p>
          <div className="flex gap-6">
            <span className="hover:text-slate-300">Privacy Policy</span>
            <span className="hover:text-slate-300">Terms of Service</span>
            <span className="hover:text-slate-300">Truth in Lending Disclosure</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
