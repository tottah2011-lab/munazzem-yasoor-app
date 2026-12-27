export type MonthlyBudgetInput = {
  income: number;
  urgent: {
    amount: number;
    installment?: { monthsTotal: number; monthsPaid: number };
  }[];
  /** محفوظة للبيانات القديمة فقط، ولا تدخل في الحساب */
  extraIncome?: { amount: number }[];
  dailyExpenses?: { amount: number }[];
  monthlyPlan?: { spent: number }[];
};

/** المصروف المتبقي = الدخل الأساسي − التقسيط − الالتزامات − سداد الإنماء. */
export function calculateMonthlyBudget(month: MonthlyBudgetInput, alinmaPaidThisMonth: number) {
  const installmentsMonthly = month.urgent
    .filter((x) => x.installment && x.installment.monthsTotal > 0)
    .reduce((sum, x) => sum + x.amount, 0);
  const commitmentsTotal = month.urgent
    .filter((x) => !x.installment || x.installment.monthsTotal === 0)
    .reduce((sum, x) => sum + x.amount, 0);
  const totalOut = installmentsMonthly + commitmentsTotal + alinmaPaidThisMonth;
  const remaining = month.income - totalOut;

  return {
    installmentsMonthly,
    commitmentsTotal,
    totalOut,
    remaining,
    usedPct: Math.min(100, Math.round((totalOut / Math.max(month.income, 1)) * 100)),
  };
}
