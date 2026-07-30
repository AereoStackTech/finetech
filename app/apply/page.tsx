"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { submitLoanApplication } from "@/lib/actions";
import { LoanCalculator } from "@/components/calculator/LoanCalculator";
import { PaymentFrequencyInput } from "@/lib/financial/amortization";
import {
  ShieldCheck,
  User,
  DollarSign,
  Wrench,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Lock,
  Loader2,
  Calculator,
} from "lucide-react";

function ApplyWizardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [decision, setDecision] = useState<{
    status: string | undefined;
    message: string | undefined;
    applicationId: string | undefined;
  } | null>(null);

  const [formData, setFormData] = useState({
    applicantName: "",
    email: "",
    phone: "",
    ssnLast4: "",
    annualIncome: 55000,
    employmentStatus: "EMPLOYED",
    requestedAmount: Number(searchParams.get("amount")) || 3200,
    termMonths: Number(searchParams.get("term")) || 18,
    paymentFrequency: (searchParams.get("frequency") as PaymentFrequencyInput) || "bi-weekly",
    repairDetails: "Transmission overhaul / torque converter repair",
  });

  useEffect(() => {
    const amount = searchParams.get("amount");
    const term = searchParams.get("term");
    const freq = searchParams.get("frequency");
    if (amount) setFormData((prev) => ({ ...prev, requestedAmount: Number(amount) }));
    if (term) setFormData((prev) => ({ ...prev, termMonths: Number(term) }));
    if (freq) setFormData((prev) => ({ ...prev, paymentFrequency: freq as PaymentFrequencyInput }));
  }, [searchParams]);

  function validateStep(currentStep: number): boolean {
    const errs: Record<string, string> = {};

    if (currentStep === 1) {
      if (!formData.applicantName || formData.applicantName.length < 2) {
        errs.applicantName = "Full legal name is required";
      }
      if (!formData.email || !formData.email.includes("@")) {
        errs.email = "Valid email address is required";
      }
      if (!formData.phone || formData.phone.length < 10) {
        errs.phone = "Valid 10-digit phone number is required";
      }
    } else if (currentStep === 2) {
      if (!formData.ssnLast4 || formData.ssnLast4.length !== 4 || !/^\d+$/.test(formData.ssnLast4)) {
        errs.ssnLast4 = "Must be 4 numeric digits";
      }
      if (!formData.annualIncome || formData.annualIncome < 10000) {
        errs.annualIncome = "Minimum qualifying annual income is $10,000";
      }
    } else if (currentStep === 3) {
      if (!formData.requestedAmount || formData.requestedAmount < 500 || formData.requestedAmount > 15000) {
        errs.requestedAmount = "Loan amount must be between $500 and $15,000";
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleNext() {
    if (validateStep(step)) {
      setStep((prev) => Math.min(4, prev + 1));
    }
  }

  function handleBack() {
    setStep((prev) => Math.max(1, prev - 1));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateStep(3)) return;

    setLoading(true);
    setErrors({});

    const result = await submitLoanApplication(formData);
    setLoading(false);

    if (result.success) {
      setDecision({
        status: result.status,
        message: result.message,
        applicationId: result.applicationId,
      });
      setStep(4);
    } else {
      setErrors({ submit: result.error || "Submission failed" });
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      {/* Progress Steps Header */}
      <div className="mb-10">
        <div className="flex items-center justify-between relative">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-800 -translate-y-1/2 z-0" />
          <div
            className="absolute top-1/2 left-0 h-1 bg-emerald-500 -translate-y-1/2 z-0 transition-all duration-300"
            style={{ width: `${((step - 1) / 3) * 100}%` }}
          />

          {[
            { num: 1, label: "Contact Info" },
            { num: 2, label: "Income & SSN" },
            { num: 3, label: "Calculate & Terms" },
            { num: 4, label: "Decision" },
          ].map((s) => (
            <div key={s.num} className="relative z-10 flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                  step >= s.num
                    ? "bg-emerald-500 text-slate-950 shadow-emerald"
                    : "bg-slate-900 border border-slate-700 text-slate-400"
                }`}
              >
                {step > s.num ? <CheckCircle2 className="w-5 h-5" /> : s.num}
              </div>
              <span
                className={`text-xs font-semibold mt-2 hidden sm:block ${
                  step >= s.num ? "text-emerald-400" : "text-slate-500"
                }`}
              >
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Form Container */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 sm:p-10 shadow-2xl relative text-white">
        {/* Step 1: Contact Details */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold mb-2">
                <User className="w-3.5 h-3.5" /> Step 1 of 3: Applicant Identity
              </div>
              <h2 className="text-2xl font-bold text-white">Contact & Personal Details</h2>
              <p className="text-slate-400 text-sm">Provide your official legal contact information for pre-approval verification.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Full Legal Name</label>
                <input
                  type="text"
                  value={formData.applicantName}
                  onChange={(e) => setFormData({ ...formData, applicantName: e.target.value })}
                  placeholder="e.g. Marcus Vance"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
                {errors.applicantName && <p className="text-xs text-red-400 mt-1">{errors.applicantName}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="marcus@example.com"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                  {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="(555) 000-0000"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                  {errors.phone && <p className="text-xs text-red-400 mt-1">{errors.phone}</p>}
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="py-3 px-6 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-sm transition-all flex items-center gap-2 shadow-emerald"
              >
                <span>Continue to Income</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Income & Employment */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold mb-2">
                <DollarSign className="w-3.5 h-3.5" /> Step 2 of 3: Financial Background
              </div>
              <h2 className="text-2xl font-bold text-white">Income & SSN Verification</h2>
              <p className="text-slate-400 text-sm">We use a soft credit pull that will NOT lower your credit score.</p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Employment Status</label>
                  <select
                    value={formData.employmentStatus}
                    onChange={(e) => setFormData({ ...formData, employmentStatus: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="EMPLOYED">Employed (Full-Time / Part-Time)</option>
                    <option value="SELF_EMPLOYED">Self-Employed / Contractor</option>
                    <option value="RETIRED">Retired / Pension</option>
                    <option value="OTHER">Other Income Source</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Gross Annual Income ($)</label>
                  <input
                    type="number"
                    value={formData.annualIncome}
                    onChange={(e) => setFormData({ ...formData, annualIncome: Number(e.target.value) })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 font-bold text-emerald-400"
                  />
                  {errors.annualIncome && <p className="text-xs text-red-400 mt-1">{errors.annualIncome}</p>}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-emerald-400" /> Social Security Number (Last 4 Digits Only)
                </label>
                <input
                  type="password"
                  maxLength={4}
                  value={formData.ssnLast4}
                  onChange={(e) => setFormData({ ...formData, ssnLast4: e.target.value })}
                  placeholder="e.g. 4821"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 font-mono tracking-widest"
                />
                {errors.ssnLast4 && <p className="text-xs text-red-400 mt-1">{errors.ssnLast4}</p>}
                <span className="text-[11px] text-slate-500 block mt-1">Encrypted with 256-bit AES OWASP top security standards.</span>
              </div>
            </div>

            <div className="pt-4 flex justify-between">
              <button
                type="button"
                onClick={handleBack}
                className="py-3 px-6 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-sm transition-colors flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="py-3 px-6 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-sm transition-all flex items-center gap-2 shadow-emerald"
              >
                <span>Continue to Calculator</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Dynamic Calculator & Pre-Approval Submission */}
        {step === 3 && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold mb-2">
                <Calculator className="w-3.5 h-3.5" /> Step 3 of 3: Live Calculator & Terms
              </div>
              <h2 className="text-2xl font-bold text-white">Interactive Loan Options & Submission</h2>
              <p className="text-slate-400 text-sm">
                Adjust terms (12, 18, 24 months) and frequencies (weekly, bi-weekly, monthly) to see your exact payment schedule before submitting.
              </p>
            </div>

            {errors.submit && (
              <div className="bg-red-500/10 border border-red-500/30 p-3 rounded-lg flex items-center gap-2 text-xs text-red-400">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errors.submit}</span>
              </div>
            )}

            {/* Embedded Live Loan Calculator */}
            <div className="my-4">
              <LoanCalculator
                initialAmount={formData.requestedAmount}
                initialTerm={formData.termMonths}
                initialFrequency={formData.paymentFrequency}
                onSelectOption={(amount, term, frequency) => {
                  setFormData((prev) => ({
                    ...prev,
                    requestedAmount: amount,
                    termMonths: term,
                    paymentFrequency: frequency,
                  }));
                }}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Transmission Repair Details / Shop Notes</label>
              <textarea
                rows={2}
                value={formData.repairDetails}
                onChange={(e) => setFormData({ ...formData, repairDetails: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="pt-4 flex justify-between">
              <button
                type="button"
                onClick={handleBack}
                className="py-3 px-6 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-sm transition-colors flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="py-3.5 px-8 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 font-extrabold rounded-xl text-sm transition-all flex items-center gap-2 shadow-emerald"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing Pre-Approval...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5" />
                    <span>Submit Pre-Approval Application</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Step 4: Decision Result */}
        {step === 4 && decision && (
          <div className="text-center py-6 space-y-6">
            {decision.status === "APPROVED" ? (
              <div className="w-20 h-20 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-full flex items-center justify-center mx-auto shadow-emerald">
                <CheckCircle2 className="w-10 h-10" />
              </div>
            ) : (
              <div className="w-20 h-20 bg-amber-500/20 text-amber-400 border border-amber-500/40 rounded-full flex items-center justify-center mx-auto">
                <ShieldCheck className="w-10 h-10" />
              </div>
            )}

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block mb-1">
                Instant Decision Result
              </span>
              <h2 className="text-3xl font-extrabold text-white">
                {decision.status === "APPROVED" ? "Pre-Approval Granted!" : "Application Submitted for Review"}
              </h2>
              <p className="text-slate-300 text-sm max-w-md mx-auto mt-2 leading-relaxed">
                {decision.message}
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 max-w-md mx-auto text-left text-xs space-y-2">
              <div className="flex justify-between text-slate-400">
                <span>Application Reference ID:</span>
                <span className="font-mono text-white font-bold">{decision.applicationId}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Requested Repair Amount:</span>
                <span className="text-emerald-400 font-bold">${formData.requestedAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Selected Term & Frequency:</span>
                <span className="text-white font-semibold">
                  {formData.termMonths} Months ({formData.paymentFrequency})
                </span>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => router.push("/dashboard")}
                className="w-full sm:w-auto px-8 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-sm transition-all shadow-emerald"
              >
                Go to Customer Portal &rarr;
              </button>
              <button
                onClick={() => router.push("/admin/applications")}
                className="w-full sm:w-auto px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold rounded-xl text-sm border border-slate-700"
              >
                View Admin Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ApplyPage() {
  return (
    <div className="min-h-screen bg-[#080D1A] text-slate-100 flex flex-col font-sans">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<div className="text-center py-20 text-slate-400">Loading wizard...</div>}>
          <ApplyWizardContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
