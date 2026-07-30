"use client";

import { useState, useMemo } from "react";
import { calculatePaymentFee, PaymentMethod, calculateLoan } from "@/lib/finance";
import { submitPayment } from "@/lib/actions";
import {
  CreditCard,
  DollarSign,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldAlert,
  Wrench,
  X,
  History,
  TrendingDown,
  Lock,
} from "lucide-react";

export function CustomerDashboardClient({ initialUser }: { initialUser: any }) {
  const [user, setUser] = useState(initialUser);
  const activeLoan = user?.loans?.[0];

  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState<number>(activeLoan?.periodicPaymentCents ? (activeLoan.periodicPaymentCents / 100) : 98.42);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("ACH");
  const [loading, setLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Live fee calculation
  const feeCalc = useMemo(() => {
    return calculatePaymentFee(paymentAmount, paymentMethod);
  }, [paymentAmount, paymentMethod]);

  if (!user || !activeLoan) {
    return (
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-10 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-amber-400 mx-auto" />
        <h3 className="text-xl font-bold text-white">No Active Loan Found</h3>
        <p className="text-slate-400 text-sm max-w-md mx-auto">
          You currently don't have an active transmission loan account. Please complete a pre-approval application to get started.
        </p>
        <a
          href="/apply"
          className="inline-block py-3 px-6 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-sm transition-all"
        >
          Apply for Financing &rarr;
        </a>
      </div>
    );
  }

  const paidTotal = activeLoan.totalRepaymentCents / 100 - activeLoan.remainingBalanceCents / 100;
  const progressPercent = Math.min(100, Math.round(((paidTotal / (activeLoan.totalRepaymentCents / 100))) * 100));

  // Amortization schedule preview
  const loanCalc = calculateLoan({
    amount: activeLoan.amountCents / 100,
    termMonths: activeLoan.termMonths,
    frequency: activeLoan.paymentFrequency,
    annualInterestRate: activeLoan.annualInterestRate,
  });

  async function handlePaymentSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setPaymentSuccess(null);
    setPaymentError(null);

    const res = await submitPayment({
      loanId: activeLoan.id,
      userId: user.id,
      amount: paymentAmount,
      paymentMethod,
    });

    setLoading(false);

    if (res.success) {
      setPaymentSuccess(res.message || null);
      // Update local state balance
      activeLoan.remainingBalanceCents = (res.remainingBalanceDollars || 0) * 100;
      activeLoan.transactions.unshift({
        id: res.transactionRef,
        amountCents: Math.round(Number(paymentAmount) * 100),
        paymentMethod,
        isAch: paymentMethod === "ACH",
        surchargeAmountCents: (res.totalPaidDollars || 0) ? (paymentMethod === "ACH" ? 0 : Math.round(Number(paymentAmount) * 0.03 * 100) / 100) * 100 : 0,
        totalPaidCents: (res.totalPaidDollars || 0) * 100,
        status: "COMPLETED",
        transactionRef: res.transactionRef,
        createdAt: new Date().toISOString(),
      });
      setUser({ ...user });
    } else {
      setPaymentError(res.error || "Payment failed");
    }
  }

  return (
    <div className="space-y-8">
      {/* Dashboard Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest block mb-1">
            Customer Portal Account
          </span>
          <h1 className="text-3xl font-extrabold text-white">Welcome back, {user.name}</h1>
          <p className="text-slate-400 text-xs mt-1">
            Transmission Repair Financing • Loan Ref: <span className="font-mono text-slate-300">{activeLoan.id.slice(0, 8)}</span>
          </p>
        </div>

        <button
          onClick={() => {
            setPaymentAmount(activeLoan.periodicPaymentCents ? (activeLoan.periodicPaymentCents / 100) : 98.42);
            setIsPaymentModalOpen(true);
          }}
          className="py-3 px-6 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-sm transition-all shadow-emerald flex items-center justify-center gap-2"
        >
          <CreditCard className="w-4 h-4" />
          <span>Make a Payment</span>
        </button>
      </div>

      {/* Hero Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Card 1: Remaining Balance */}
        <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Remaining Balance</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white">${(activeLoan.remainingBalanceCents / 100).toFixed(2)}</div>
          <p className="text-xs text-slate-400 mt-2">Original Loan: ${(activeLoan.amountCents / 100).toLocaleString()}</p>
        </div>

        {/* Card 2: Next Payment Due */}
        <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Next Payment Due</span>
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-emerald-400">${(activeLoan.periodicPaymentCents ? (activeLoan.periodicPaymentCents / 100) : 98.42).toFixed(2)}</div>
          <p className="text-xs text-slate-400 mt-2">
            Due on {new Date(activeLoan.nextDueDate).toLocaleDateString()} ({activeLoan.paymentFrequency.toLowerCase()})
          </p>
        </div>

        {/* Card 3: Interest Rate & Term */}
        <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rate & Term</span>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white">{activeLoan.annualInterestRate}% APR</div>
          <p className="text-xs text-slate-400 mt-2">{activeLoan.termMonths} Months Installment Loan</p>
        </div>

        {/* Card 4: Surcharge-Free Option */}
        <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Preferred Payment</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Lock className="w-5 h-5" />
            </div>
          </div>
          <div className="text-xl font-bold text-emerald-400">Auto ACH Draft</div>
          <p className="text-xs text-slate-400 mt-2">0% Surcharge vs 3% Credit/Venmo Fee</p>
        </div>
      </div>

      {/* Repayment Progress Bar */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-3">
        <div className="flex justify-between text-xs font-semibold text-slate-300">
          <span>Loan Payoff Progress ({progressPercent}% Paid)</span>
          <span>
            ${paidTotal.toFixed(2)} / ${(activeLoan.totalRepaymentCents / 100).toFixed(2)}
          </span>
        </div>
        <div className="w-full bg-slate-900 rounded-full h-3.5 overflow-hidden border border-slate-800">
          <div
            className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Main Grid: Transaction History & Scheduled Appointments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Transaction History Table */}
        <div className="lg:col-span-2 bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-white flex items-center gap-2">
              <History className="w-5 h-5 text-emerald-400" />
              Payment Transaction History
            </h3>
            <span className="text-xs text-slate-400">{activeLoan.transactions.length} Transactions</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 uppercase font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Ref #</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Base Payment</th>
                  <th className="py-3 px-4">Surcharge (3%)</th>
                  <th className="py-3 px-4">Total Charged</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {activeLoan.transactions.map((p: any) => (
                  <tr key={p.id} className="hover:bg-slate-900/40">
                    <td className="py-3 px-4">{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 px-4 font-mono text-slate-400">{p.transactionRef}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded font-semibold text-[11px] ${
                        p.isAch ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" : "bg-blue-500/10 text-blue-400 border border-blue-500/30"
                      }`}>
                        {p.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium">${p.amount.toFixed(2)}</td>
                    <td className="py-3 px-4 text-slate-400">
                      {p.surchargeAmount > 0 ? `+$${p.surchargeAmount.toFixed(2)}` : "$0.00 (ACH)"}
                    </td>
                    <td className="py-3 px-4 font-bold text-white">${p.totalPaid.toFixed(2)}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Paid
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Scheduled Shop Appointments & Repair Info */}
        <div className="space-y-6">
          <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="font-bold text-lg text-white flex items-center gap-2">
              <Wrench className="w-5 h-5 text-emerald-400" />
              Transmission Shop Repairs
            </h3>

            {user.appointments && user.appointments.length > 0 ? (
              <div className="space-y-3">
                {user.appointments.map((apt: any) => (
                  <div key={apt.id} className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-2">
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-white text-sm">{apt.serviceType} Repair</span>
                      <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold rounded uppercase">
                        {apt.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{apt.shopLocation}</p>
                    <div className="flex items-center gap-3 text-xs text-slate-300 pt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-emerald-400" /> {apt.preferredDate}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-emerald-400" /> {apt.preferredTime}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">No active shop visits scheduled.</p>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Payment Submission Modal */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0F172A] border border-slate-800 rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative text-white space-y-6">
            <button
              onClick={() => setIsPaymentModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Make a Loan Payment</h3>
                <p className="text-slate-400 text-xs">ACH drafts have $0 fees. Alternative methods incur 3% surcharge.</p>
              </div>
            </div>

            {paymentSuccess ? (
              <div className="bg-emerald-500/10 border border-emerald-500/30 p-6 rounded-xl text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h4 className="font-bold text-lg text-white">Payment Completed!</h4>
                <p className="text-xs text-slate-300">{paymentSuccess}</p>
                <button
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-lg text-sm transition-colors"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handlePaymentSubmit} className="space-y-4">
                {paymentError && (
                  <div className="bg-red-500/10 border border-red-500/30 p-3 rounded-lg flex items-center gap-2 text-xs text-red-400">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{paymentError}</span>
                  </div>
                )}

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Payment Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min={1}
                    max={activeLoan.remainingBalanceCents / 100}
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-sm font-bold text-emerald-400 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Select Payment Method</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: "ACH", label: "ACH Draft", fee: "0% Fee" },
                      { id: "CREDIT_CARD", label: "Credit Card", fee: "3% Surcharge" },
                      { id: "APPLE_PAY", label: "Apple Pay", fee: "3% Surcharge" },
                      { id: "VENMO", label: "Venmo", fee: "3% Surcharge" },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id as PaymentMethod)}
                        className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all ${
                          paymentMethod === m.id
                            ? "bg-emerald-500/10 border-emerald-500 text-emerald-400"
                            : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <div className="font-bold text-white">{m.label}</div>
                        <div className={m.id === "ACH" ? "text-emerald-400" : "text-amber-400"}>{m.fee}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Surcharge Calculation Breakdown Card */}
                <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Base Payment Amount:</span>
                    <span className="font-semibold text-white">${feeCalc.baseAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Processing Fee Surcharge ({feeCalc.feePercentage}%):</span>
                    <span className={feeCalc.isAch ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>
                      +${feeCalc.surchargeAmount.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-200 pt-2 border-t border-slate-800 font-bold text-sm">
                    <span>Total Payment Charged:</span>
                    <span className="text-emerald-400">${feeCalc.totalPaid.toFixed(2)}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 font-extrabold rounded-xl text-sm transition-all shadow-emerald flex items-center justify-center gap-2"
                  >
                    {loading ? "Processing Transaction..." : `Submit Payment ($${feeCalc.totalPaid.toFixed(2)})`}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
