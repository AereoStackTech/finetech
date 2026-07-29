import { calculateAmortizationSchedule } from "../amortization";

function runTests() {
  console.log("=== Running Amortization Math Verification Tests ===");

  // Test Case 1: Monthly schedule ($5,000 for 12 months at 14.99%)
  console.log("\n[Test 1] Monthly Frequency ($5,000, 12 months, 14.99%)");
  const monthlyRes = calculateAmortizationSchedule({
    principal: 5000,
    termMonths: 12,
    paymentFrequency: "monthly",
    annualInterestRate: 14.99,
  });

  console.log(`- Total Periods: ${monthlyRes.totalPeriods} (Expected: 12)`);
  console.log(`- Periodic Payment: $${monthlyRes.periodicPayment}`);
  console.log(`- Final Balance: $${monthlyRes.schedule[monthlyRes.schedule.length - 1].remainingBalance}`);
  console.log(`- Total Repayment: $${monthlyRes.totalRepayment}`);
  console.log(`- Total Interest: $${monthlyRes.totalInterest}`);

  if (monthlyRes.schedule[monthlyRes.schedule.length - 1].remainingBalance !== 0) {
    throw new Error("Test 1 Failed: Final balance must be 0");
  }
  if (monthlyRes.totalPeriods !== 12) {
    throw new Error("Test 1 Failed: Total periods must be 12");
  }

  // Test Case 2: Bi-Weekly schedule ($7,500 for 18 months at 14.99%)
  console.log("\n[Test 2] Bi-Weekly Frequency ($7,500, 18 months, 14.99%)");
  const biweeklyRes = calculateAmortizationSchedule({
    principal: 7500,
    termMonths: 18,
    paymentFrequency: "bi-weekly",
    annualInterestRate: 14.99,
  });

  console.log(`- Total Periods: ${biweeklyRes.totalPeriods} (Expected: 39)`);
  console.log(`- Periodic Payment: $${biweeklyRes.periodicPayment}`);
  console.log(`- Final Balance: $${biweeklyRes.schedule[biweeklyRes.schedule.length - 1].remainingBalance}`);

  if (biweeklyRes.schedule[biweeklyRes.schedule.length - 1].remainingBalance !== 0) {
    throw new Error("Test 2 Failed: Final balance must be 0");
  }

  // Test Case 3: Weekly schedule ($10,000 for 24 months at 14.99%)
  console.log("\n[Test 3] Weekly Frequency ($10,000, 24 months, 14.99%)");
  const weeklyRes = calculateAmortizationSchedule({
    principal: 10000,
    termMonths: 24,
    paymentFrequency: "weekly",
    annualInterestRate: 14.99,
  });

  console.log(`- Total Periods: ${weeklyRes.totalPeriods} (Expected: 104)`);
  console.log(`- Periodic Payment: $${weeklyRes.periodicPayment}`);
  console.log(`- Final Balance: $${weeklyRes.schedule[weeklyRes.schedule.length - 1].remainingBalance}`);

  if (weeklyRes.schedule[weeklyRes.schedule.length - 1].remainingBalance !== 0) {
    throw new Error("Test 3 Failed: Final balance must be 0");
  }

  console.log("\n✅ ALL AMORTIZATION TESTS PASSED SUCCESSFULLY!");
}

runTests();
