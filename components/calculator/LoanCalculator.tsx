"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  calculateAmortizationSchedule,
  AmortizationScheduleItem,
  PaymentFrequencyInput,
} from "@/lib/financial/amortization";
import { Calculator, Calendar, DollarSign, ArrowRight, Table, ShieldAlert } from "lucide-react";

interface LoanCalculatorProps {
  initialAmount?: number;
  initialTerm?: number;
  initialFrequency?: PaymentFrequencyInput;
  onSelectOption?: (amount: number, term: number, frequency: PaymentFrequencyInput) => void;
}

export function LoanCalculator({
  initialAmount = 3200,
  initialTerm = 18,
  initialFrequency = "bi-weekly",
  onSelectOption,
}: LoanCalculatorProps) {
  const [amount, setAmount] = useState<number>(initialAmount);
  const [termMonths, setTermMonths] = useState<number>(initialTerm);
  const [frequency, setFrequency] = useState<PaymentFrequencyInput>(initialFrequency);
  const [showSchedule, setShowSchedule] = useState<boolean>(false);

  const result = useMemo(() => {
    return calculateAmortizationSchedule({
      principal: amount,
      termMonths,
      paymentFrequency: frequency,
      annualInterestRate: 14.99,
    });
  }, [amount, termMonths, frequency]);

  const handleTermChange = (term: number) => {
    setTermMonths(term);
    if (onSelectOption) onSelectOption(amount, term, frequency);
  };

  const handleFrequencyChange = (freq: PaymentFrequencyInput) => {
    setFrequency(freq);
    if (onSelectOption) onSelectOption(amount, termMonths, freq);
  };

  const handleAmountChange = (val: number) => {
    setAmount(val);
    if (onSelectOption) onSelectOption(val, termMonths, frequency);
  };

  return (
    <div id="calculator" className="bg-[#0F172A] rounded-2xl border border-slate-800 shadow-2xl p-6 sm:p-8 text-white relative overflow-hidden">
      {/* Background Subtle Accent */}
      <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-stretch">
        {/* Left Inputs Column */}
        <div className="flex-1 space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Calculator className="w-3.5 h-3.5" /> Dynamic Payment Calculator
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Estimate Your Repair Installments
            </h3>
            <p className="text-slate-400 text-sm mt-1">
              Select your repair budget, payment terms, and frequency to preview your schedule options in real-time.
            </p>
          </div>

          {/* Amount Slider & Input */}
          <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                Transmission Repair Cost
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-400 font-bold text-lg">$</span>
                <input
                  type="number"
                  min={500}
                  max={15000}
                  step={100}
                  value={amount}
                  onChange={(e) => handleAmountChange(Math.max(500, Math.min(15000, Number(e.target.value) || 500)))}
                  className="w-32 bg-slate-950 border border-slate-700 rounded-lg pl-7 pr-3 py-1.5 font-bold text-right text-emerald-400 text-lg focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <input
              type="range"
              min={500}
              max={15000}
              step={100}
              value={amount}
              onChange={(e) => handleAmountChange(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <div className="flex justify-between text-xs font-medium text-slate-400">
              <span>$500</span>
              <span>$7,500</span>
              <span>$15,000</span>
            </div>
          </div>

          {/* Term Selector (12, 18, 24 months) */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Financing Term Options
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[12, 18, 24].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => handleTermChange(term)}
                  className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                    termMonths === term
                      ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-emerald font-bold"
                      : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700"
                  }`}
                >
                  {term} Months
                </button>
              ))}
            </div>
          </div>

          {/* Frequency Selector (Weekly, Bi-weekly, Monthly) */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Payment Frequency
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Weekly (52x)", val: "weekly" },
                { label: "Bi-Weekly (26x)", val: "bi-weekly" },
                { label: "Monthly (12x)", val: "monthly" },
              ].map((freqItem) => (
                <button
                  key={freqItem.val}
                  type="button"
                  onClick={() => handleFrequencyChange(freqItem.val as PaymentFrequencyInput)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                    frequency === freqItem.val
                      ? "bg-slate-800 text-emerald-400 border-emerald-500 shadow-sm"
                      : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {freqItem.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Output Column */}
        <div className="w-full lg:w-96 bg-slate-900/90 rounded-xl border border-slate-800 p-6 flex flex-col justify-between space-y-6">
          <div>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider block mb-1">
              Estimated {result.paymentFrequency} Payment
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl sm:text-5xl font-extrabold text-emerald-400 tracking-tight">
                ${result.periodicPayment.toFixed(2)}
              </span>
              <span className="text-sm font-semibold text-slate-400">/{result.paymentFrequency.replace("-weekly", "wk").replace("ly", "")}</span>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-800 space-y-3 text-sm">
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400">Principal Repair Amount:</span>
                <span className="font-semibold text-white">${result.principal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400">Fixed Interest Rate (APR):</span>
                <span className="font-semibold text-emerald-400">{result.annualInterestRate}% APR</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400">Total Finance Charge:</span>
                <span className="font-semibold text-white">${result.totalInterest.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-300 pt-2 border-t border-slate-800 font-bold">
                <span className="text-white">Total Amount Payable:</span>
                <span className="text-emerald-400 text-base">${result.totalRepayment.toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg flex items-center gap-2 text-xs text-emerald-300">
              <ShieldAlert className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>0% Fee with Automated ACH Bank Drafts</span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <button
              type="button"
              onClick={() => setShowSchedule(!showSchedule)}
              className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <Table className="w-4 h-4 text-emerald-400" />
              {showSchedule ? "Hide Amortization Schedule" : "View Full Amortization Table"}
            </button>

            <Link
              href={`/apply?amount=${amount}&term=${termMonths}&frequency=${frequency}`}
              className="w-full py-3.5 px-6 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-sm transition-all shadow-emerald flex items-center justify-center gap-2 group"
            >
              <span>Get Pre-Approved Now</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      {/* Amortization Schedule Table Preview */}
      {showSchedule && (
        <div className="mt-8 pt-6 border-t border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-bold text-lg text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-400" />
              Amortization Schedule ({result.totalPeriods} Payments)
            </h4>
            <span className="text-xs text-slate-400">Fixed Rate: {result.annualInterestRate}% APR</span>
          </div>

          <div className="max-h-80 overflow-y-auto border border-slate-800 rounded-xl bg-slate-950/60 scrollbar-thin scrollbar-thumb-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-300 font-semibold sticky top-0 border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Total Payment</th>
                  <th className="py-3 px-4">Principal</th>
                  <th className="py-3 px-4">Interest</th>
                  <th className="py-3 px-4">Remaining Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {result.schedule.map((item: AmortizationScheduleItem) => (
                  <tr key={item.paymentNumber} className="hover:bg-slate-900/40">
                    <td className="py-2.5 px-4 font-mono font-bold text-slate-400">{item.paymentNumber}</td>
                    <td className="py-2.5 px-4">{item.dueDate}</td>
                    <td className="py-2.5 px-4 font-semibold text-white">${item.totalPayment.toFixed(2)}</td>
                    <td className="py-2.5 px-4 text-emerald-400">${item.principalComponent.toFixed(2)}</td>
                    <td className="py-2.5 px-4 text-slate-400">${item.interestComponent.toFixed(2)}</td>
                    <td className="py-2.5 px-4 font-mono font-medium">${item.remainingBalance.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
