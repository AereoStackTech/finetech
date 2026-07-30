"use client";

import { useState } from "react";
import { updateLoanApplicationStatus } from "@/lib/actions";
import { PaymentFrequencyInput } from "@/lib/financial/amortization";
import {
  UserCheck,
  CheckCircle2,
  XCircle,
  Clock,
  DollarSign,
  FileText,
  AlertCircle,
  X,
  Sliders,
  Calendar,
  ListOrdered,
} from "lucide-react";

export function AdminDashboardClient({
  initialApplications,
  initialLoans,
}: {
  initialApplications: any[];
  initialLoans: any[];
}) {
  const [applications, setApplications] = useState(initialApplications);
  const [loans, setLoans] = useState(initialLoans);
  const [filter, setFilter] = useState<string>("ALL");

  // Underwriting Decision Modal State
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [selectedLoanSchedules, setSelectedLoanSchedules] = useState<any | null>(null);
  const [decisionNotes, setDecisionNotes] = useState("");
  const [interestRate, setInterestRate] = useState<number>(14.99);
  const [frequency, setFrequency] = useState<PaymentFrequencyInput>("bi-weekly");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filteredApps = applications.filter((app) => {
    if (filter === "ALL") return true;
    return app.status === filter;
  });

  const pendingCount = applications.filter((a) => a.status === "PENDING").length;
  const approvedCount = applications.filter((a) => a.status === "APPROVED").length;
  const totalApprovedCapital = loans.reduce((sum, l) => sum + l.amount, 0);

  async function handleDecision(status: "APPROVED" | "DENIED") {
    if (!selectedApp) return;
    setLoading(true);
    setMsg(null);
    setError(null);

    const res = await updateLoanApplicationStatus({
      applicationId: selectedApp.id,
      status,
      decisionNotes,
      interestRate,
      frequency,
    });

    setLoading(false);

    if (res.success) {
      setMsg(res.message || null);
      const updatedApps = applications.map((a) =>
        a.id === selectedApp.id ? { ...a, status, decisionNotes } : a
      );
      setApplications(updatedApps);
      setTimeout(() => {
        setSelectedApp(null);
        setMsg(null);
      }, 1200);
    } else {
      setError(res.error || "Decision failed");
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold mb-2">
            <UserCheck className="w-3.5 h-3.5" /> Licensed Credit Grantor Portal
          </div>
          <h1 className="text-3xl font-extrabold text-white">Underwriting & Loan Management</h1>
          <p className="text-slate-400 text-xs mt-1">Review pre-approval applications, perform soft credit checks, and automatically generate installment schedules.</p>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6">
          <span className="text-xs font-bold text-slate-400 uppercase">Pending Review</span>
          <div className="text-3xl font-extrabold text-amber-400 mt-2">{pendingCount}</div>
          <p className="text-[11px] text-slate-500 mt-1">Awaiting Underwriter Decision</p>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6">
          <span className="text-xs font-bold text-slate-400 uppercase">Approved Applications</span>
          <div className="text-3xl font-extrabold text-emerald-400 mt-2">{approvedCount}</div>
          <p className="text-[11px] text-slate-500 mt-1">Pre-Approvals Granted</p>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6">
          <span className="text-xs font-bold text-slate-400 uppercase">Approved Portfolio</span>
          <div className="text-3xl font-extrabold text-white mt-2">${totalApprovedCapital.toLocaleString()}</div>
          <p className="text-[11px] text-slate-500 mt-1">Total Credit Line Issued</p>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6">
          <span className="text-xs font-bold text-slate-400 uppercase">Active Accounts</span>
          <div className="text-3xl font-extrabold text-emerald-400 mt-2">{loans.length}</div>
          <p className="text-[11px] text-slate-500 mt-1">Serviced Loan Records</p>
        </div>
      </div>

      {/* Applications Queue Table */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <h3 className="font-bold text-xl text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" />
            Loan Applications Queue
          </h3>

          {/* Filter Pills */}
          <div className="flex bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs">
            {["ALL", "PENDING", "APPROVED", "DENIED"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  filter === f
                    ? "bg-emerald-500 text-slate-950 font-bold shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-slate-400 uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Applicant</th>
                <th className="py-3 px-4">Income & SSN</th>
                <th className="py-3 px-4">Requested Repair</th>
                <th className="py-3 px-4">Term & Frequency</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Underwriting Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {filteredApps.map((app) => (
                <tr key={app.id} className="hover:bg-slate-900/40">
                  <td className="py-3 px-4">
                    <div className="font-bold text-white text-sm">{app.applicantName}</div>
                    <div className="text-slate-400">{app.email} • {app.phone}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-emerald-400">${app.annualIncome.toLocaleString()}/yr</div>
                    <div className="text-slate-400">SSN: ***-**-{app.ssnLast4}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-white">${app.requestedAmount.toLocaleString()}</div>
                    <div className="text-slate-400 truncate max-w-xs">{app.repairDetails}</div>
                  </td>
                  <td className="py-3 px-4 font-semibold">
                    {app.termMonths} Months ({app.paymentFrequency || "monthly"})
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        app.status === "APPROVED"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                          : app.status === "DENIED" || app.status === "REJECTED"
                          ? "bg-red-500/10 text-red-400 border border-red-500/30"
                          : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                      }`}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    {app.loan && (
                      <button
                        onClick={() => setSelectedLoanSchedules(app.loan)}
                        className="py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-slate-700 rounded-lg text-xs font-semibold"
                      >
                        Schedule ({app.loan.paymentSchedules?.length || 0})
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setSelectedApp(app);
                        setDecisionNotes(app.decisionNotes || "");
                        if (app.paymentFrequency) setFrequency(app.paymentFrequency as PaymentFrequencyInput);
                      }}
                      className="py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold transition-colors"
                    >
                      Underwrite &rarr;
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Decision Underwriting Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0F172A] border border-slate-800 rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative text-white space-y-6">
            <button
              onClick={() => setSelectedApp(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                <Sliders className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Underwriting Decision</h3>
                <p className="text-slate-400 text-xs">Review applicant credit data and issue active loan schedule</p>
              </div>
            </div>

            {msg && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-lg flex items-center gap-2 text-xs text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{msg}</span>
              </div>
            )}

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 p-3 rounded-lg flex items-center gap-2 text-xs text-red-400">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Applicant Name:</span>
                <span className="font-bold text-white">{selectedApp.applicantName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Annual Income / SSN:</span>
                <span className="font-semibold text-emerald-400">
                  ${selectedApp.annualIncome.toLocaleString()} (SSN: {selectedApp.ssnLast4})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Requested Financing:</span>
                <span className="font-bold text-white">${selectedApp.requestedAmount.toLocaleString()} ({selectedApp.termMonths}m)</span>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Interest Rate (APR %)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={interestRate}
                    onChange={(e) => setInterestRate(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-bold text-emerald-400"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Payment Frequency</label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as PaymentFrequencyInput)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-semibold"
                  >
                    <option value="weekly">Weekly (52x)</option>
                    <option value="bi-weekly">Bi-Weekly (26x)</option>
                    <option value="monthly">Monthly (12x)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Decision Notes</label>
                <textarea
                  rows={2}
                  value={decisionNotes}
                  onChange={(e) => setDecisionNotes(e.target.value)}
                  placeholder="e.g. Approved based on verified income and ratio..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDecision("DENIED")}
                className="py-3 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/40 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <XCircle className="w-4 h-4" /> Deny Application
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDecision("APPROVED")}
                className="py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold rounded-xl text-xs transition-all shadow-emerald flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Approve & Generate Loan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Schedule Detail Modal */}
      {selectedLoanSchedules && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-[#0F172A] border border-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative text-white space-y-4">
            <button
              onClick={() => setSelectedLoanSchedules(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold flex items-center gap-2">
              <ListOrdered className="w-5 h-5 text-emerald-400" />
              Generated Payment Schedule
            </h3>

            <div className="max-h-80 overflow-y-auto border border-slate-800 rounded-xl bg-slate-950/80">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-slate-400 font-semibold sticky top-0">
                  <tr>
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">Due Date</th>
                    <th className="py-2.5 px-3">Expected ($)</th>
                    <th className="py-2.5 px-3">Principal ($)</th>
                    <th className="py-2.5 px-3">Interest ($)</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {selectedLoanSchedules.paymentSchedules?.map((ps: any) => (
                    <tr key={ps.id}>
                      <td className="py-2 px-3 font-mono text-slate-400">{ps.paymentNumber}</td>
                      <td className="py-2 px-3">{new Date(ps.dueDate).toISOString().split("T")[0]}</td>
                      <td className="py-2 px-3 font-bold text-white">${(ps.expectedAmountCents / 100).toFixed(2)}</td>
                      <td className="py-2 px-3 text-emerald-400">${(ps.principalCents / 100).toFixed(2)}</td>
                      <td className="py-2 px-3 text-slate-400">${(ps.interestCents / 100).toFixed(2)}</td>
                      <td className="py-2 px-3 font-bold text-[11px] text-amber-400">{ps.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
