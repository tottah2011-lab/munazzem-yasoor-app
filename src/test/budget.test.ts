import { describe, expect, it } from "vitest";
import { calculateMonthlyBudget } from "../lib/budget";

describe("حساب المصروف الشهري", () => {
  it("يخصم التقسيط والالتزامات وسداد الإنماء فقط من الدخل الأساسي", () => {
    const result = calculateMonthlyBudget(
      {
        income: 3000,
        urgent: [
          { amount: 500, installment: { monthsTotal: 12, monthsPaid: 2 } },
          { amount: 250 },
        ],
        extraIncome: [{ amount: 900 }],
        dailyExpenses: [{ amount: 400 }],
        monthlyPlan: [{ spent: 350 }],
      },
      300,
    );

    expect(result.installmentsMonthly).toBe(500);
    expect(result.commitmentsTotal).toBe(250);
    expect(result.totalOut).toBe(1050);
    expect(result.remaining).toBe(1950);
  });
});
