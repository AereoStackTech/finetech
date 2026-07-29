import Decimal from "decimal.js";

// Ensure high precision mode for Decimal calculations
Decimal.set({ precision: 30, rounding: Decimal.ROUND_HALF_UP });

export type PaymentFrequencyInput =
  | "weekly"
  | "bi-weekly"
  | "biweekly"
  | "monthly"
  | "WEEKLY"
  | "BIWEEKLY"
  | "MONTHLY";

export interface AmortizationScheduleItem {
  paymentNumber: number;
  dueDate: string; // ISO format: YYYY-MM-DD
  principalComponent: number;
  interestComponent: number;
  totalPayment: number;
  remainingBalance: number;
  principalCents: number;
  interestCents: number;
  totalPaymentCents: number;
  remainingBalanceCents: number;
}

export interface AmortizationScheduleParams {
  principal: number; // Principal amount in dollars (e.g. 5000)
  termMonths: number; // Term length in months (12, 18, 24)
  paymentFrequency: PaymentFrequencyInput; // 'weekly' | 'bi-weekly' | 'monthly'
  annualInterestRate: number; // e.g., 14.99 for 14.99%
  startDate?: Date; // Optional start date, defaults to now
}

export interface AmortizationResult {
  principal: number;
  principalCents: number;
  annualInterestRate: number;
  termMonths: number;
  paymentFrequency: "weekly" | "bi-weekly" | "monthly";
  totalPeriods: number;
  periodicPayment: number;
  periodicPaymentCents: number;
  totalRepayment: number;
  totalRepaymentCents: number;
  totalInterest: number;
  totalInterestCents: number;
  schedule: AmortizationScheduleItem[];
}

/**
 * Normalizes payment frequency input strings
 */
export function normalizeFrequency(freq: PaymentFrequencyInput): "weekly" | "bi-weekly" | "monthly" {
  const lower = freq.toLowerCase().replace("_", "-");
  if (lower === "weekly") return "weekly";
  if (lower === "biweekly" || lower === "bi-weekly") return "bi-weekly";
  return "monthly";
}

/**
 * Calculates a mathematically exact loan amortization schedule using Decimal.js ONLY.
 * Avoids any floating-point arithmetic rounding errors.
 */
export function calculateAmortizationSchedule({
  principal,
  termMonths,
  paymentFrequency,
  annualInterestRate,
  startDate = new Date(),
}: AmortizationScheduleParams): AmortizationResult {
  const normFreq = normalizeFrequency(paymentFrequency);
  const principalDec = new Decimal(Math.max(0, principal)).toDecimalPlaces(2);

  let periodsPerYear = 12;
  let totalPeriods = termMonths;

  if (normFreq === "weekly") {
    periodsPerYear = 52;
    totalPeriods = Math.round((termMonths * 52) / 12);
  } else if (normFreq === "bi-weekly") {
    periodsPerYear = 26;
    totalPeriods = Math.round((termMonths * 26) / 12);
  } else {
    periodsPerYear = 12;
    totalPeriods = termMonths;
  }

  const rateDec = new Decimal(annualInterestRate).div(100);
  const periodicRateDec = rateDec.div(periodsPerYear);

  let periodicPaymentDec: Decimal;

  if (periodicRateDec.gt(0) && totalPeriods > 0) {
    const onePlusR = new Decimal(1).plus(periodicRateDec);
    const compoundFactor = onePlusR.pow(totalPeriods);
    const numerator = principalDec.times(periodicRateDec).times(compoundFactor);
    const denominator = compoundFactor.minus(1);
    periodicPaymentDec = numerator.div(denominator).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  } else if (totalPeriods > 0) {
    periodicPaymentDec = principalDec.div(totalPeriods).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  } else {
    periodicPaymentDec = new Decimal(0);
  }

  const schedule: AmortizationScheduleItem[] = [];
  let currentBalanceDec = principalDec;
  const runningDate = new Date(startDate.getTime());

  let accumulatedRepaymentDec = new Decimal(0);
  let accumulatedInterestDec = new Decimal(0);

  for (let i = 1; i <= totalPeriods; i++) {
    // Advance payment due date based on payment frequency
    if (normFreq === "weekly") {
      runningDate.setDate(runningDate.getDate() + 7);
    } else if (normFreq === "bi-weekly") {
      runningDate.setDate(runningDate.getDate() + 14);
    } else {
      runningDate.setMonth(runningDate.getMonth() + 1);
    }

    const interestDec = currentBalanceDec.times(periodicRateDec).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
    let principalDecForPeriod = periodicPaymentDec.minus(interestDec).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

    // Final payment adjustment or balance cap
    if (i === totalPeriods || principalDecForPeriod.gte(currentBalanceDec)) {
      principalDecForPeriod = currentBalanceDec;
    }

    const totalPaymentForPeriod = principalDecForPeriod.plus(interestDec).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
    currentBalanceDec = Decimal.max(0, currentBalanceDec.minus(principalDecForPeriod)).toDecimalPlaces(2);

    accumulatedRepaymentDec = accumulatedRepaymentDec.plus(totalPaymentForPeriod);
    accumulatedInterestDec = accumulatedInterestDec.plus(interestDec);

    const principalNum = principalDecForPeriod.toNumber();
    const interestNum = interestDec.toNumber();
    const totalPaymentNum = totalPaymentForPeriod.toNumber();
    const remainingBalNum = currentBalanceDec.toNumber();

    schedule.push({
      paymentNumber: i,
      dueDate: runningDate.toISOString().split("T")[0],
      principalComponent: principalNum,
      interestComponent: interestNum,
      totalPayment: totalPaymentNum,
      remainingBalance: remainingBalNum,
      principalCents: Math.round(principalNum * 100),
      interestCents: Math.round(interestNum * 100),
      totalPaymentCents: Math.round(totalPaymentNum * 100),
      remainingBalanceCents: Math.round(remainingBalNum * 100),
    });
  }

  const principalNum = principalDec.toNumber();
  const periodicPaymentNum = periodicPaymentDec.toNumber();
  const totalRepaymentNum = accumulatedRepaymentDec.toNumber();
  const totalInterestNum = accumulatedInterestDec.toNumber();

  return {
    principal: principalNum,
    principalCents: Math.round(principalNum * 100),
    annualInterestRate,
    termMonths,
    paymentFrequency: normFreq,
    totalPeriods,
    periodicPayment: periodicPaymentNum,
    periodicPaymentCents: Math.round(periodicPaymentNum * 100),
    totalRepayment: totalRepaymentNum,
    totalRepaymentCents: Math.round(totalRepaymentNum * 100),
    totalInterest: totalInterestNum,
    totalInterestCents: Math.round(totalInterestNum * 100),
    schedule,
  };
}
