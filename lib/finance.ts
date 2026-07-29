export type PaymentFrequency = "WEEKLY" | "BIWEEKLY" | "MONTHLY";
export type PaymentMethod = "ACH" | "CREDIT_CARD" | "APPLE_PAY" | "VENMO";

export interface AmortizationScheduleItem {
  paymentNumber: number;
  dueDate: string;
  paymentAmount: number;
  principal: number;
  interest: number;
  remainingBalance: number;
}

export interface LoanCalculationResult {
  principal: number;
  interestRate: number;
  termMonths: number;
  frequency: PaymentFrequency;
  totalPeriods: number;
  periodicPayment: number;
  totalRepayment: number;
  totalInterest: number;
  schedule: AmortizationScheduleItem[];
}

/**
 * Calculates loan payment terms, interest breakdown, and amortization schedule
 */
export function calculateLoan({
  amount,
  termMonths = 12,
  frequency = "MONTHLY",
  annualInterestRate = 14.99,
  startDate = new Date(),
}: {
  amount: number;
  termMonths: number;
  frequency: PaymentFrequency;
  annualInterestRate?: number;
  startDate?: Date;
}): LoanCalculationResult {
  const principal = Math.max(0, amount);
  let periodsPerYear = 12;
  let totalPeriods = termMonths;

  if (frequency === "WEEKLY") {
    periodsPerYear = 52;
    totalPeriods = Math.round(termMonths * (52 / 12)); // 12m -> 52, 18m -> 78, 24m -> 104
  } else if (frequency === "BIWEEKLY") {
    periodsPerYear = 26;
    totalPeriods = Math.round(termMonths * (26 / 12)); // 12m -> 26, 18m -> 39, 24m -> 52
  } else {
    periodsPerYear = 12;
    totalPeriods = termMonths; // 12, 18, 24
  }

  const periodicRate = (annualInterestRate / 100) / periodsPerYear;

  let periodicPayment = 0;
  if (periodicRate > 0) {
    periodicPayment =
      (principal * periodicRate * Math.pow(1 + periodicRate, totalPeriods)) /
      (Math.pow(1 + periodicRate, totalPeriods) - 1);
  } else {
    periodicPayment = principal / totalPeriods;
  }

  // Round periodic payment to 2 decimal places
  periodicPayment = Math.round(periodicPayment * 100) / 100;

  const schedule: AmortizationScheduleItem[] = [];
  let currentBalance = principal;
  let runningDate = new Date(startDate.getTime());

  for (let i = 1; i <= totalPeriods; i++) {
    // Advance date
    if (frequency === "WEEKLY") {
      runningDate.setDate(runningDate.getDate() + 7);
    } else if (frequency === "BIWEEKLY") {
      runningDate.setDate(runningDate.getDate() + 14);
    } else {
      runningDate.setMonth(runningDate.getMonth() + 1);
    }

    const interestForPeriod = Math.round(currentBalance * periodicRate * 100) / 100;
    let principalForPeriod = Math.round((periodicPayment - interestForPeriod) * 100) / 100;

    if (i === totalPeriods || currentBalance - principalForPeriod < 0) {
      principalForPeriod = Math.round(currentBalance * 100) / 100;
    }

    currentBalance = Math.max(0, Math.round((currentBalance - principalForPeriod) * 100) / 100);

    schedule.push({
      paymentNumber: i,
      dueDate: runningDate.toISOString().split("T")[0],
      paymentAmount: Math.round((principalForPeriod + interestForPeriod) * 100) / 100,
      principal: principalForPeriod,
      interest: interestForPeriod,
      remainingBalance: currentBalance,
    });
  }

  const totalRepayment = schedule.reduce((sum, item) => sum + item.paymentAmount, 0);
  const totalInterest = Math.round((totalRepayment - principal) * 100) / 100;

  return {
    principal,
    interestRate: annualInterestRate,
    termMonths,
    frequency,
    totalPeriods,
    periodicPayment,
    totalRepayment: Math.round(totalRepayment * 100) / 100,
    totalInterest,
    schedule,
  };
}

/**
 * Payment surcharge engine: 3% fee for non-ACH methods (Credit Card, Apple Pay, Venmo)
 */
export function calculatePaymentFee(amount: number, method: PaymentMethod) {
  const isAch = method === "ACH";
  const feeRate = isAch ? 0.0 : 0.03; // 3% for non-ACH
  const surchargeAmount = Math.round(amount * feeRate * 100) / 100;
  const totalPaid = Math.round((amount + surchargeAmount) * 100) / 100;

  return {
    baseAmount: amount,
    paymentMethod: method,
    isAch,
    feePercentage: isAch ? 0 : 3,
    surchargeAmount,
    totalPaid,
  };
}
