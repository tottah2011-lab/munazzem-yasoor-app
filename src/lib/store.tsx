import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { calculateMonthlyBudget } from "./budget";

export type UrgentExpense = {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  paid: boolean;
  notes?: string;
  category?: string;
  installment?: {
    monthsTotal: number;
    monthsPaid: number;
  };
  /** قسط مرحّل تلقائيًا من شهر سابق */
  carried?: boolean;
};

export type PostponableExpense = {
  id: string;
  name: string;
  amount: number;
  priority: "low" | "medium" | "high";
  category?: string;
  notes?: string;
  bought?: boolean;
  boughtDate?: string;
  icon?: string;
  carried?: boolean;
};



export type Debt = {
  id: string;
  creditor: string;
  amount: number;
  dueDate: string;
  notes?: string;
  paid: boolean;
  paidDate?: string;
};

export type WellnessFreq = "daily" | "weekly" | "twice";

export type WellnessItem = {
  id: string;
  label: string;
  done: boolean;
  freq?: WellnessFreq;
  doneDates?: string[];
};

/** بداية أسبوع (السبت) بصيغة YYYY-MM-DD */
export function weekStart(d = new Date()) {
  const x = new Date(d);
  const diff = (x.getDay() + 1) % 7; // السبت = بداية الأسبوع
  x.setDate(x.getDate() - diff);
  return x.toISOString().slice(0, 10);
}

export function isThisWeek(date: string) {
  return date >= weekStart();
}

export const freqTarget = (f?: WellnessFreq) => (f === "twice" ? 2 : 1);

/** تاريخ اليوم YYYY-MM-DD */
export function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

/** هل أُنجز العنصر اليوم (اليومية كل يوم بيومه) أو أُكمل هدفه الأسبوعي */
export function isDoneToday(i: WellnessItem) {
  const f = i.freq ?? "daily";
  const dates = i.doneDates ?? [];
  if (f === "daily") return dates.includes(todayKey());
  return dates.filter(isThisWeek).length >= freqTarget(f);
}

export type WellnessListKey =
  | "meals"
  | "skinCare"
  | "hairCare"
  | "skinWeekly"
  | "hairWeekly"
  | "worship"
  | "habits"
  | "selfDev"
  | "onlineWork"
  | "achievements"
  | "concerns"
  | "workouts"
  | "vitamins";

export type JournalEntry = {
  id: string;
  date: string;
  mood: "great" | "good" | "meh" | "bad";
  happy: string;
  sad: string;
};

/** قياسات اليوم — كل يوم بتاريخه */
export type DailyMetrics = {
  water: number;
  calories: number;
  weight: number;
  sleep: number;
  steps: number;
};

export type WellnessState = {
  journal: JournalEntry[];
  dailyLogs: Record<string, Partial<DailyMetrics>>;
  calorieTarget: number;
  waterCups: number;
  waterGoal: number;
  weightKg: number;
  weightHistory: { date: string; kg: number }[];
  meals: WellnessItem[];
  skinCare: WellnessItem[];
  hairCare: WellnessItem[];
  skinWeekly: WellnessItem[];
  hairWeekly: WellnessItem[];
  worship: WellnessItem[];
  habits: WellnessItem[];
  selfDev: WellnessItem[];
  onlineWork: WellnessItem[];
  achievements: WellnessItem[];
  concerns: WellnessItem[];
  workouts: WellnessItem[];
  vitamins: WellnessItem[];
  sleepHours: number;
  mood: "great" | "good" | "meh" | "bad";
  steps: number;
  stepsGoal: number;
};



export type Theme = "light" | "dark";

export type BudgetSplit = { needs: number; wants: number; savings: number };

export type SavingsGoal = {
  id: string;
  name: string;
  target: number;
  current: number;
  notes?: string;
  startMonth?: string;
  durationMonths?: number;
  deposits?: { id: string; date: string; amount: number }[];
};

export type PlanSpendLog = {
  id: string;
  date: string; // YYYY-MM-DD
  amount: number;
};

export type PlanItem = {
  id: string;
  category: string;
  amount: number;
  spent: number;
  icon?: string;
  logs?: PlanSpendLog[];
};

export type ExtraIncome = {
  id: string;
  source: string;
  amount: number;
  date: string;
  note?: string;
  icon?: string;
};

export type DailyExpense = {
  id: string;
  name: string;
  amount: number;
  date: string;
  category?: string;
  mistake?: boolean;
  note?: string;
};

export type AlinmaPayment = {
  id: string;
  amount: number;
  date: string;
  note?: string;
  /** ربط السداد بسحبة معيّنة */
  borrowId?: string;
};

export type AlinmaBorrow = {
  id: string;
  amount: number;
  date: string;
  reason: string;
  /** كم سُدد من هذي السحبة */
  paidAmount?: number;
};

export type AlinmaSavings = {
  total: number;
  payments: AlinmaPayment[];
  borrows?: AlinmaBorrow[];
};

/** أهداف 2027 — أحلامي وحياتي 💫 */
export type Goal2027 = {
  id: string;
  title: string;
  icon: string;
  area: "مالي" | "صحة" | "روح" | "عمل" | "حياة";
  note?: string;
  target?: number;
  saved?: number;
  /** المبلغ الشهري المخصص لهذا الحلم */
  monthly?: number;
  /** يُخصم/يُتابع تلقائيًا من ادخار الإنماء */
  fromAlinma?: boolean;
  /** آخر شهر تم فيه إضافة المبلغ الشهري تلقائيًا YYYY-MM */
  lastFunded?: string;
  done: boolean;
  doneDate?: string;
};

/** الميزانية الشهرية المحسوبة تلقائيًا */
export type MonthBudget = {
  expectedIncome: number;
  receivedIncome: number;
  /** الدخل الذي حان موعد نزوله حتى تاريخ اليوم */
  arrivedIncome: number;
  extrasTotal: number;
  installmentsMonthly: number;
  commitmentsTotal: number;
  alinmaPaidThisMonth: number;
  alinmaBorrowedThisMonth: number;
  goalsMonthly: number;
  totalOut: number;
  remaining: number;
  usedPct: number;
  /** الأيام المتبقية في الشهر */
  daysLeft: number;
  /** المسموح صرفه يوميًا لباقي الشهر */
  dailyAllowance: number;
  /** تاريخ آخر تحديث تلقائي YYYY-MM-DD */
  updatedAt: string;
};




export type SurplusEntry = {
  id: string;
  month: string; // YYYY-MM
  amount: number;
  date: string;
  note?: string;
  destination?: "alinma" | "savings";
};


export type IncomeSource = {
  id: string;
  name: string;
  amount: number;
  day: number; // يوم النزول بالميلادي
  emoji?: string;
  received?: boolean;
};

export function defaultIncomeSources(): IncomeSource[] {
  return [
    { id: uid(), name: "الضمان الاجتماعي", amount: 1479, day: 1, emoji: "🏛️", received: false },
    { id: uid(), name: "حساب المواطن", amount: 720, day: 10, emoji: "🇸🇦", received: false },
  ];
}

export type MonthData = {
  income: number;
  incomeSources: IncomeSource[];
  extraIncome: ExtraIncome[];
  urgent: UrgentExpense[];
  postponable: PostponableExpense[];
  debts: Debt[];
  monthlyPlan: PlanItem[];
  dailyExpenses: DailyExpense[];
  rewardClaimed: boolean;
  rewardNote?: string;
};

type State = {
  currentMonth: string; // YYYY-MM
  months: Record<string, MonthData>;
  wellness: WellnessState;
  theme: Theme;
  budgetSplit: BudgetSplit;
  savings: SavingsGoal[];
  alinmaSavings: AlinmaSavings;
  surplusEntries: SurplusEntry[];
  goals2027: Goal2027[];
};


type Ctx = MonthData & {
  serializeState: () => string;
  currentMonth: string;
  months: Record<string, MonthData>;
  monthKeys: string[];
  totalIncome: number;
  extrasTotal: number;
  savedFromExtras: number;
  surplusEntries: SurplusEntry[];
  surplusTotal: number;
  paymentDueDate: string;
  isLate: boolean;
  daysLate: number;
  wellness: WellnessState;
  theme: Theme;
  budgetSplit: BudgetSplit;
  savings: SavingsGoal[];
  alinmaSavings: AlinmaSavings;
  goals2027: Goal2027[];
  budget: MonthBudget;
  incomeForecast: { month: string; label: string; total: number; sources: IncomeSource[] }[];
  autoFundGoals: () => void;

  setCurrentMonth: (m: string) => void;
  goPrevMonth: () => void;
  goNextMonth: () => void;

  setIncome: (n: number) => void;
  addIncomeSource: (s: Omit<IncomeSource, "id">) => void;
  updateIncomeSource: (id: string, patch: Partial<IncomeSource>) => void;
  removeIncomeSource: (id: string) => void;
  toggleIncomeReceived: (id: string) => void;
  addExtraIncome: (e: Omit<ExtraIncome, "id">) => void;
  removeExtraIncome: (id: string) => void;

  addUrgent: (e: Omit<UrgentExpense, "id">) => void;
  updateUrgent: (id: string, patch: Partial<UrgentExpense>) => void;
  removeUrgent: (id: string) => void;
  payInstallmentMonth: (id: string) => void;

  addPostponable: (e: Omit<PostponableExpense, "id">) => void;
  removePostponable: (id: string) => void;
  moveToUrgent: (id: string) => void;
  toggleWishBought: (id: string) => void;

  saveSurplus: (amount: number, note?: string, destination?: "alinma" | "savings") => void;
  removeSurplus: (id: string) => void;


  addDebt: (d: Omit<Debt, "id" | "paid">) => void;
  payDebt: (id: string) => void;
  removeDebt: (id: string) => void;

  addDaily: (d: Omit<DailyExpense, "id">) => void;
  updateDaily: (id: string, patch: Partial<DailyExpense>) => void;
  toggleDailyMistake: (id: string) => void;
  removeDaily: (id: string) => void;

  setAlinmaTotal: (n: number) => void;
  addAlinmaPayment: (p: Omit<AlinmaPayment, "id">) => void;
  removeAlinmaPayment: (id: string) => void;
  addAlinmaBorrow: (b: Omit<AlinmaBorrow, "id">) => void;
  removeAlinmaBorrow: (id: string) => void;
  payAlinmaBorrow: (borrowId: string, amount: number, date?: string) => void;
  carryFromPrevMonth: () => void;

  addGoal2027: (g: Omit<Goal2027, "id" | "done">) => void;
  updateGoal2027: (id: string, patch: Partial<Goal2027>) => void;
  toggleGoal2027: (id: string) => void;
  addToGoal2027: (id: string, amount: number) => void;
  removeGoal2027: (id: string) => void;

  resetAlinma: () => void;

  setWellness: (patch: Partial<WellnessState>) => void;
  saveJournalEntry: (e: Omit<JournalEntry, "id">) => void;
  removeJournalEntry: (id: string) => void;
  toggleWellnessItem: (list: WellnessListKey, id: string, date?: string) => void;
  logWellnessSession: (list: WellnessListKey, id: string, date?: string) => void;
  undoWellnessSession: (list: WellnessListKey, id: string, date?: string) => void;
  setDailyMetrics: (date: string, patch: Partial<DailyMetrics>) => void;
  addWellnessItem: (list: WellnessListKey, label: string, freq?: WellnessFreq) => void;
  setWellnessItemFreq: (list: WellnessListKey, id: string, freq: WellnessFreq) => void;
  renameWellnessItem: (list: WellnessListKey, id: string, label: string) => void;
  removeWellnessItem: (list: WellnessListKey, id: string) => void;

  toggleTheme: () => void;
  setBudgetSplit: (patch: Partial<BudgetSplit>) => void;

  addSavingsGoal: (g: Omit<SavingsGoal, "id" | "current"> & { current?: number }) => void;
  updateSavingsGoal: (id: string, patch: Partial<SavingsGoal>) => void;
  addToSavings: (id: string, amount: number) => void;
  removeSavingsGoal: (id: string) => void;

  addPlanItem: (p: Omit<PlanItem, "id" | "spent"> & { spent?: number }) => void;
  updatePlanItem: (id: string, patch: Partial<PlanItem>) => void;
  spendOnPlan: (id: string, amount: number, date?: string) => void;
  removePlanLog: (id: string, logId: string) => void;
  resetPlanSpent: (id: string) => void;
  removePlanItem: (id: string) => void;

  claimReward: (note?: string) => void;
  unclaimReward: () => void;
};


const STORAGE_KEY = "monazem-masareefi-v2";
const LEGACY_KEY = "monazem-masareefi-v1";

const encouragements = [
  "أحسنتِ! خطوة ذكية نحو استقرارك المالي 💚",
  "رائع! التزامك يصنع الفرق 🌱",
  "ممتاز! كل سداد يقربك من هدفك ✨",
  "أنتِ على الطريق الصحيح، استمري! 🚀",
  "قرار موفق! ميزانيتك تشكرك 🙌",
  "الالتزام هو سر النجاح المالي 💎",
];
const pickEncouragement = () => encouragements[Math.floor(Math.random() * encouragements.length)];

const uid = () => Math.random().toString(36).slice(2, 10);

/** يوم السداد ثابت: 10 من كل شهر ميلادي */
export const PAYMENT_DAY = 10;

export function paymentDueDateOf(month: string) {
  return `${month}-${String(PAYMENT_DAY).padStart(2, "0")}`;
}

/** كم يوم مرّ على موعد السداد (10 من الشهر) — 0 يعني ما تأخرتِ */
export function daysLateFor(month: string, now: Date = new Date()) {
  const [y, m] = month.split("-").map(Number);
  const due = new Date(y, (m || 1) - 1, PAYMENT_DAY);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.floor((today.getTime() - due.getTime()) / 86400000);
  return diff > 0 ? diff : 0;
}


export function monthKey(d: Date = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function monthLabel(key: string) {
  const [y, m] = key.split("-").map(Number);
  const date = new Date(y, (m || 1) - 1, 1);
  try {
    return new Intl.DateTimeFormat("ar", { month: "long", year: "numeric" }).format(date);
  } catch {
    return key;
  }
}

export function shiftMonth(key: string, delta: number) {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(y, (m || 1) - 1 + delta, 1);
  return monthKey(d);
}

const defaultWellness: WellnessState = {
  journal: [],
  dailyLogs: {},
  calorieTarget: 2000,
  waterCups: 0,
  waterGoal: 8,
  weightKg: 70,
  weightHistory: [],
  meals: [
    { id: "m1", label: "فطور صحي", done: false },
    { id: "m2", label: "غداء متوازن", done: false },
    { id: "m3", label: "عشاء خفيف", done: false },
    { id: "m4", label: "سناك فواكه", done: false },
  ],
  skinCare: [
    { id: "s1", label: "غسول الوجه", done: false, freq: "daily", doneDates: [] },
    { id: "s3", label: "مرطب", done: false, freq: "daily", doneDates: [] },
    { id: "s4", label: "واقي شمس", done: false, freq: "daily", doneDates: [] },
  ],
  hairCare: [
    { id: "h1", label: "تمشيط الشعر", done: false, freq: "daily", doneDates: [] },
    { id: "h5", label: "سيروم الشعر", done: false, freq: "daily", doneDates: [] },
  ],
  skinWeekly: [
    { id: "sw1", label: "تقشير البشرة", done: false, freq: "twice", doneDates: [] },
    { id: "sw2", label: "ماسك الوجه", done: false, freq: "twice", doneDates: [] },
  ],
  hairWeekly: [
    { id: "hw1", label: "زيت الشعر", done: false, freq: "twice", doneDates: [] },
    { id: "hw2", label: "غسل الشعر", done: false, freq: "twice", doneDates: [] },
    { id: "hw3", label: "ماسك الشعر", done: false, freq: "twice", doneDates: [] },
  ],
  worship: [
    { id: "wp1", label: "الصلوات الخمس 🕌", done: false, freq: "daily", doneDates: [] },
    { id: "wp2", label: "ورد القرآن 📖", done: false, freq: "daily", doneDates: [] },
    { id: "wp3", label: "أذكار الصباح والمساء 🤲", done: false, freq: "daily", doneDates: [] },
    { id: "wp4", label: "قيام / نافلة 🌙", done: false, freq: "daily", doneDates: [] },
  ],
  habits: [
    { id: "bath1", label: "الاستحمام حسب الحاجة", done: false, freq: "daily", doneDates: [] },
    { id: "body1", label: "ترطيب الجسم", done: false, freq: "daily", doneDates: [] },
  ],

  selfDev: [
    { id: "sd1", label: "قراءة كتاب تطويري", done: false },
    { id: "sd2", label: "كورس / درس جديد", done: false },
    { id: "sd3", label: "تعلّم مهارة", done: false },
  ],
  onlineWork: [
    { id: "ow1", label: "الرد على العملاء", done: false },
    { id: "ow2", label: "نشر محتوى", done: false },
    { id: "ow3", label: "متابعة الطلبات", done: false },
  ],
  achievements: [
    { id: "ac1", label: "أنجزت مهمة كنت مؤجلتها 🎯", done: false },
  ],
  concerns: [
    { id: "cn1", label: "حبوب البشرة 🌸", done: false },
    { id: "cn2", label: "تساقط الشعر 💇‍♀️", done: false },
  ],
  workouts: [
    { id: "wk1", label: "سكوات × 15 🍑", done: false },
    { id: "wk2", label: "بلانك 30 ثانية 🪷", done: false },
    { id: "wk3", label: "تمرين ذراعين بأوزان خفيفة 💪", done: false },
    { id: "wk4", label: "إطالة 5 دقائق 🧘‍♀️", done: false },
  ],
  vitamins: [
    { id: "vt1", label: "فيتامين د ☀️", done: false, freq: "weekly", doneDates: [] },
    { id: "vt2", label: "حديد 🩸", done: false, freq: "daily", doneDates: [] },
    { id: "vt3", label: "أوميقا 3 🐟", done: false, freq: "daily", doneDates: [] },
    { id: "vt4", label: "بيوتين للشعر 💇‍♀️", done: false, freq: "daily", doneDates: [] },
  ],
  sleepHours: 7,
  mood: "good",
  steps: 0,
  stepsGoal: 8000,
};


function emptyMonth(income?: number): MonthData {
  const incomeSources = defaultIncomeSources();
  return {
    income: income ?? incomeSources.reduce((s, x) => s + x.amount, 0),
    incomeSources,
    extraIncome: [],
    urgent: [],
    postponable: [],
    debts: [],
    monthlyPlan: [],
    dailyExpenses: [],
    rewardClaimed: false,
  };
}

/** شهر جديد + ترحيل التقسيط غير المكتمل تلقائيًا */
function carryMonth(prev?: MonthData): MonthData {
  const base = emptyMonth(prev?.income);
  if (!prev) return base;
  const carried = prev.urgent
    .filter((x) => x.installment && x.installment.monthsTotal > 0 && x.installment.monthsPaid < x.installment.monthsTotal)
    .map((x) => ({ ...x, id: uid(), paid: false, carried: true }));
  const carriedWishlist = (prev.postponable ?? [])
    .filter((x) => !x.bought)
    .map((x) => ({ ...x, id: uid(), carried: true }));
  return {
    ...base,
    incomeSources: prev.incomeSources.map((s) => ({ ...s, id: uid(), received: false })),
    income: prev.income,
    urgent: carried,
    postponable: carriedWishlist,
    monthlyPlan: prev.monthlyPlan.map((p) => ({ ...p, id: uid(), spent: 0, logs: [] })),
  };
}

/**
 * مزامنة الأقساط المرحّلة مع الشهور التالية الموجودة مسبقًا:
 * - قسط غير مكتمل → ينتقل للشهر التالي (ويبقى حتى يُقفل).
 * - قسط اكتمل → يُحذف من الشهور التالية.
 * يعتمد التطابق على الاسم + وجود تقسيط.
 */
function syncCarriedForward(months: Record<string, MonthData>, fromKey: string): Record<string, MonthData> {
  const result = { ...months };
  let prevKey = fromKey;
  let prev = result[prevKey];
  while (prev) {
    const nextKey = shiftMonth(prevKey, 1);
    const next = result[nextKey];
    if (!next) break;
    const byName = new Map(prev.urgent.filter((x) => x.installment).map((x) => [x.name, x]));
    const activeNames = new Set(
      prev.urgent
        .filter((x) => x.installment && x.installment.monthsPaid < x.installment.monthsTotal)
        .map((x) => x.name),
    );
    // احذف المرحّلة التي اكتملت أو حُذفت من مصدرها
    const kept = next.urgent.filter((x) => !x.carried || (x.installment && activeNames.has(x.name)));
    // حدّث تقدّم المرحّلة الباقية من الشهر السابق
    const updated = kept.map((x) => {
      if (!x.carried) return x;
      const src = byName.get(x.name);
      if (!src?.installment) return x;
      return { ...x, amount: src.amount, dueDate: src.dueDate, category: src.category, installment: { ...src.installment }, paid: false };
    });
    // أضف المرحّلة الجديدة غير الموجودة بعد
    const have = new Set(updated.filter((x) => x.carried).map((x) => x.name));
    const additions = [...activeNames]
      .filter((n) => !have.has(n))
      .map((n) => {
        const src = byName.get(n)!;
        return { ...src, id: uid(), paid: false, carried: true };
      });
    // مزامنة قائمة الأمنيات المرحّلة: غير المشتراة تنتقل، المشتراة/المحذوفة تختفي
    const wishByName = new Map((prev.postponable ?? []).map((x) => [x.name, x]));
    const activeWishNames = new Set((prev.postponable ?? []).filter((x) => !x.bought).map((x) => x.name));
    const keptWish = (next.postponable ?? []).filter((x) => !x.carried || activeWishNames.has(x.name));
    const updatedWish = keptWish.map((x) => {
      if (!x.carried) return x;
      const src = wishByName.get(x.name);
      if (!src) return x;
      return { ...x, amount: src.amount, priority: src.priority, category: src.category, notes: src.notes, icon: src.icon, bought: false, boughtDate: undefined };
    });
    const haveWish = new Set(updatedWish.filter((x) => x.carried).map((x) => x.name));
    const wishAdditions = [...activeWishNames]
      .filter((n) => !haveWish.has(n))
      .map((n) => ({ ...wishByName.get(n)!, id: uid(), carried: true }));
    result[nextKey] = { ...next, urgent: [...additions, ...updated], postponable: [...wishAdditions, ...updatedWish] };
    prevKey = nextKey;
    prev = result[nextKey];
  }
  return result;
}



/** يعبّي أي شهر ناقص بين أقدم شهر وأحدث شهر (أو الشهر الحالي) بترحيل تلقائي */
function fillMonthGaps(months: Record<string, MonthData>, currentKey: string): Record<string, MonthData> {
  const keys = Object.keys(months).sort();
  if (keys.length === 0) return months;
  const result = { ...months };
  const last = [currentKey, keys[keys.length - 1]].sort()[1];
  let k = keys[0];
  while (k < last) {
    const next = shiftMonth(k, 1);
    if (!result[next]) result[next] = carryMonth(result[k]);
    k = next;
  }
  return result;
}

/** يشغّل الترحيل التلقائي على كل الشهور من الأقدم للأحدث */
function syncAllMonths(months: Record<string, MonthData>): Record<string, MonthData> {
  const keys = Object.keys(months).sort();
  if (keys.length === 0) return months;
  return syncCarriedForward(months, keys[0]);
}

function seedMonth(): MonthData {
  const incomeSources = defaultIncomeSources();
  return {
    income: incomeSources.reduce((s, x) => s + x.amount, 0),
    incomeSources,
    extraIncome: [],
    urgent: [
      { id: uid(), name: "الإيجار", amount: 800, dueDate: "", paid: false, category: "سكن" },
      { id: uid(), name: "فاتورة الكهرباء", amount: 120, dueDate: "", paid: false, category: "فواتير" },
      { id: uid(), name: "وقود السيارة", amount: 200, dueDate: "", paid: true, category: "مواصلات" },
    ],
    postponable: [
      { id: uid(), name: "ملابس جديدة", amount: 150, priority: "low" },
      { id: uid(), name: "قهوة", amount: 40, priority: "medium" },
    ],
    debts: [
      { id: uid(), creditor: "أحمد", amount: 300, dueDate: "", paid: false },
    ],
    monthlyPlan: [
      { id: uid(), category: "سكن وإيجار", amount: 800, spent: 0, icon: "🏠" },
      { id: uid(), category: "طعام وبقالة", amount: 400, spent: 0, icon: "🛒" },
      { id: uid(), category: "مواصلات", amount: 200, spent: 0, icon: "⛽" },
      { id: uid(), category: "قهوة", amount: 120, spent: 0, icon: "☕" },
      { id: uid(), category: "ادخار", amount: 300, spent: 0, icon: "🏦" },
    ],
    dailyExpenses: [],
    rewardClaimed: false,
  };
}

export function defaultGoals2027(): Goal2027[] {
  return [
    { id: uid(), title: "أسدد كل التزاماتي وأبدأ 2027 بصفر ديون", icon: "🕊️", area: "مالي", done: false },
    { id: uid(), title: "صندوق طوارئ يكفيني 6 شهور", icon: "🏦", area: "مالي", target: 10000, saved: 0, done: false },
    { id: uid(), title: "روتين عناية ثابت وبشرة صافية", icon: "🌸", area: "صحة", done: false },
    { id: uid(), title: "ورد يومي من القرآن ما ينقطع", icon: "📖", area: "روح", done: false },
    { id: uid(), title: "أفق للخدمات الإلكترونية تصير دخل ثابت", icon: "💻", area: "عمل", done: false },
    { id: uid(), title: "رحلة أحلامي 💗", icon: "✈️", area: "حياة", target: 6000, saved: 0, done: false },
  ];
}

function defaultState(): State {
  const key = monthKey();
  return {
    currentMonth: key,
    months: { [key]: seedMonth() },
    wellness: defaultWellness,
    theme: "light",
    budgetSplit: { needs: 50, wants: 30, savings: 20 },
    savings: [
      { id: uid(), name: "صندوق الطوارئ", target: 5000, current: 1200 },
      { id: uid(), name: "رحلة صيفية", target: 3000, current: 500 },
    ],
    alinmaSavings: { total: 0, payments: [] },
    surplusEntries: [],
    goals2027: defaultGoals2027(),
  };
}

function normalizeMonth(m: Partial<MonthData> | undefined): MonthData {
  const base = emptyMonth();
  if (!m) return base;
  const incomeSources = (m.incomeSources ?? base.incomeSources).map((x) => ({ ...x }));
  return {
    income: incomeSources.reduce((s, x) => s + x.amount, 0),
    incomeSources,
    extraIncome: (m.extraIncome ?? []).map((x) => ({ ...x })),
    urgent: m.urgent ?? [],
    postponable: m.postponable ?? [],
    debts: m.debts ?? [],
    monthlyPlan: (m.monthlyPlan ?? []).map((p) => ({ ...p, spent: p.spent ?? 0, logs: p.logs ?? [] })),
    dailyExpenses: (m.dailyExpenses ?? []).map((d) => ({ ...d })),
    rewardClaimed: m.rewardClaimed ?? false,
    rewardNote: m.rewardNote,
  };
}

function loadState(): State {
  if (typeof window === "undefined") return defaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const key = parsed.currentMonth || monthKey();
      const months: Record<string, MonthData> = {};
      for (const [k, v] of Object.entries(parsed.months ?? {})) {
        months[k] = normalizeMonth(v as Partial<MonthData>);
      }
      if (!months[key]) months[key] = carryMonth(months[shiftMonth(key, -1)]);
      const synced = syncAllMonths(fillMonthGaps(months, key));
      return {
        currentMonth: key,
        months: synced,
        wellness: { ...defaultWellness, ...(parsed.wellness ?? {}), habits: parsed.wellness?.habits?.length ? parsed.wellness.habits : defaultWellness.habits },
        theme: parsed.theme ?? "light",
        budgetSplit: parsed.budgetSplit ?? { needs: 50, wants: 30, savings: 20 },
        savings: parsed.savings ?? [],
        alinmaSavings: parsed.alinmaSavings ?? { total: 0, payments: [] },
        surplusEntries: parsed.surplusEntries ?? [],
        goals2027: parsed.goals2027 ?? defaultGoals2027(),
      };
    }
    // migrate legacy v1
    const legacy = window.localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const p = JSON.parse(legacy);
      const key = monthKey();
      const migrated: MonthData = normalizeMonth({
        income: p.income ?? 2000,
        extraIncome: [],
        urgent: p.urgent ?? [],
        postponable: p.postponable ?? [],
        debts: p.debts ?? [],
        monthlyPlan: p.monthlyPlan ?? [],
        dailyExpenses: [],
        rewardClaimed: false,
      });
      return {
        currentMonth: key,
        months: { [key]: migrated },
        wellness: { ...defaultWellness, ...(p.wellness ?? {}), habits: p.wellness?.habits?.length ? p.wellness.habits : defaultWellness.habits },
        theme: p.theme ?? "light",
        budgetSplit: p.budgetSplit ?? { needs: 50, wants: 30, savings: 20 },
        savings: p.savings ?? [],
        alinmaSavings: { total: 0, payments: [] },
        surplusEntries: [],
        goals2027: defaultGoals2027(),
      };
    }
  } catch {}
  return defaultState();

}

// نحتفظ بالسياق على مستوى النافذة حتى لا ينكسر مع التحديث الحي (HMR)
const g = globalThis as unknown as { __storeCtx?: React.Context<Ctx | null> };
const StoreContext = g.__storeCtx ?? createContext<Ctx | null>(null);
g.__storeCtx = StoreContext;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(defaultState);
  const [hydrated, setHydrated] = useState(false);
  // تاريخ اليوم — يتحدث تلقائيًا كل يوم أو عند العودة للتطبيق فتُعاد الميزانية حسابها
  const [today, setToday] = useState(() => new Date().toISOString().slice(0, 10));

  useEffect(() => {
    setState(loadState());
    setHydrated(true);
  }, []);

  useEffect(() => {
    const tick = () => setToday((t) => {
      const now = new Date().toISOString().slice(0, 10);
      return now === t ? t : now;
    });
    const id = window.setInterval(tick, 60_000);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("focus", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("focus", tick);
    };
  }, []);


  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
    if (state.theme === "dark") document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [state, hydrated]);

  const value = useMemo<Ctx>(() => {
    const cm = state.months[state.currentMonth] ?? emptyMonth();

    const patchMonth = (patch: Partial<MonthData> | ((m: MonthData) => Partial<MonthData>)) =>
      setState((s) => {
        const prev = s.months[s.currentMonth] ?? emptyMonth();
        const delta = typeof patch === "function" ? patch(prev) : patch;
        const months = { ...s.months, [s.currentMonth]: { ...prev, ...delta } };
        return {
          ...s,
          months: syncCarriedForward(months, s.currentMonth),
        };
      });

    // الدخل الشهري = الراتب فقط. الدخل الإضافي/العمل الحر يُعتبر ادخارًا ولا يُحتسب.
    const totalIncome = cm.income;
    const extrasTotal = cm.extraIncome.reduce((a, b) => a + b.amount, 0);
    const surplusTotal = state.surplusEntries.reduce((a, b) => a + b.amount, 0);
    const daysLate = daysLateFor(state.currentMonth);
    const unpaidCommitments = cm.urgent.filter(
      (x) => !x.paid && (!x.installment || x.installment.monthsPaid < x.installment.monthsTotal),
    );

    // ===== الميزانية الشهرية المحسوبة تلقائيًا =====
    const goalsList = state.goals2027 ?? [];
    const expectedIncome = cm.incomeSources.reduce((a, b) => a + b.amount, 0);
    const receivedIncome = cm.incomeSources.filter((x) => x.received).reduce((a, b) => a + b.amount, 0);
    const inMonth = (d?: string) => (d ?? "").slice(0, 7) === state.currentMonth;
    const alinmaPaidThisMonth = state.alinmaSavings.payments
      .filter((p) => inMonth(p.date))
      .reduce((a, b) => a + b.amount, 0);
    const alinmaBorrowedThisMonth = (state.alinmaSavings.borrows ?? [])
      .filter((b) => inMonth(b.date))
      .reduce((a, b) => a + b.amount, 0);
    const goalsMonthly = goalsList
      .filter((g) => !g.done && (g.monthly ?? 0) > 0)
      .reduce((a, b) => a + (b.monthly ?? 0), 0);
    // الدخل الإضافي، الصرف الطارئ القديم، وخطط المصروف لا تدخل في هذا الحساب.
    const { installmentsMonthly, commitmentsTotal, totalOut, remaining, usedPct } = calculateMonthlyBudget(
      cm,
      alinmaPaidThisMonth,
    );

    // حسابات مرتبطة بتاريخ اليوم (تتحدث تلقائيًا كل يوم)
    const [yy, mm] = state.currentMonth.split("-").map(Number);
    const daysInMonth = new Date(yy, mm, 0).getDate();
    const isRunningMonth = today.slice(0, 7) === state.currentMonth;
    const dayOfMonth = isRunningMonth ? Number(today.slice(8, 10)) : today > state.currentMonth ? daysInMonth : 0;
    const daysLeft = Math.max(1, daysInMonth - dayOfMonth);
    const arrivedIncome = cm.incomeSources
      .filter((s) => s.received || dayOfMonth >= s.day)
      .reduce((a, b) => a + b.amount, 0);

    const budget: MonthBudget = {
      expectedIncome,
      receivedIncome,
      arrivedIncome,
      extrasTotal,
      installmentsMonthly,
      commitmentsTotal,
      alinmaPaidThisMonth,
      alinmaBorrowedThisMonth,
      goalsMonthly,
      totalOut,
      remaining,
      usedPct,
      daysLeft,
      dailyAllowance: Math.max(0, Math.round(remaining / daysLeft)),
      updatedAt: today,
    };


    // توقعات الدخل للأشهر القادمة (نفس المصادر: الضمان 1 وحساب المواطن 10)
    const incomeForecast = [0, 1, 2, 3].map((i) => {
      const key = shiftMonth(state.currentMonth, i);
      const sources = state.months[key]?.incomeSources ?? cm.incomeSources;
      return {
        month: key,
        label: monthLabel(key),
        total: sources.reduce((a, b) => a + b.amount, 0),
        sources,
      };
    });

    return {
      ...cm,
      budget,
      incomeForecast,
      currentMonth: state.currentMonth,
      months: state.months,
      monthKeys: Object.keys(state.months).sort(),
      totalIncome,
      extrasTotal,
      savedFromExtras: extrasTotal,
      surplusEntries: state.surplusEntries,
      surplusTotal,
      paymentDueDate: paymentDueDateOf(state.currentMonth),
      isLate: daysLate > 0 && unpaidCommitments.length > 0,
      daysLate,
      serializeState: () => JSON.stringify(state),
      wellness: state.wellness,
      theme: state.theme,
      budgetSplit: state.budgetSplit,
      savings: state.savings,
      alinmaSavings: state.alinmaSavings,
      goals2027: state.goals2027 ?? [],

      toggleWishBought: (id) => {
        const item = cm.postponable.find((x) => x.id === id);
        if (item && !item.bought) {
          toast.success("مبروك! حققتِ حلمك 🎀", { description: `${item.name} — انشطب من قائمتك بفرح ✨` });
        }
        patchMonth((m) => ({
          postponable: m.postponable.map((x) =>
            x.id === id
              ? { ...x, bought: !x.bought, boughtDate: !x.bought ? new Date().toISOString().slice(0, 10) : undefined }
              : x,
          ),
        }));
      },

      saveSurplus: (amount, note, destination = "alinma") => {
        if (amount <= 0) return;
        setState((s) => {
          const label = note || `فائض شهر ${s.currentMonth}`;
          const today = new Date().toISOString().slice(0, 10);
          const entry = { id: uid(), month: s.currentMonth, amount, date: today, note: label, destination };

          if (destination === "savings") {
            toast.success("الفائض انحفظ في مدخراتك 💗", {
              description: `${amount} ر.س محجوزة لك — أنتِ اللي تقررين وين تروح ✨`,
            });
            return { ...s, surplusEntries: [entry, ...s.surplusEntries] };
          }

          const paid = s.alinmaSavings.payments.reduce((a, b) => a + b.amount, 0) + amount;
          const left = Math.max(0, s.alinmaSavings.total - paid);
          toast.success("الفائض راح لسداد الإنماء 🏦🎉", {
            description:
              s.alinmaSavings.total > 0
                ? left === 0
                  ? `${amount} ر.س سدّدت باقي الإنماء — مبروك 🎊`
                  : `${amount} ر.س انضافت للسداد — متبقي ${left} ر.س 💗`
                : `${amount} ر.س انحفظت لسداد الإنماء 💗`,
          });
          return {
            ...s,
            surplusEntries: [entry, ...s.surplusEntries],
            alinmaSavings: {
              ...s.alinmaSavings,
              payments: [{ id: uid(), amount, date: today, note: label }, ...s.alinmaSavings.payments],
            },
          };
        });
      },

      removeSurplus: (id) =>
        setState((s) => ({ ...s, surplusEntries: s.surplusEntries.filter((x) => x.id !== id) })),


      addDaily: (d) => {
        if (d.mistake) {
          toast.warning("سُجّل مصروف بطريقة غلط ⚠️", { description: `${d.name} — ${d.amount} ر.س، خذيها درس 💗` });
        } else {
          toast.success("تم تسجيل مصروفك اليوم ✨", { description: `${d.name} — ${d.amount} ر.س` });
        }
        patchMonth((m) => ({ dailyExpenses: [{ ...d, id: uid() }, ...m.dailyExpenses] }));
      },
      updateDaily: (id, patch) =>
        patchMonth((m) => ({ dailyExpenses: m.dailyExpenses.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      toggleDailyMistake: (id) => {
        const item = cm.dailyExpenses.find((x) => x.id === id);
        if (item && !item.mistake) toast.warning("علّمتيه كصرف غلط ⚠️", { description: item.name });
        patchMonth((m) => ({
          dailyExpenses: m.dailyExpenses.map((x) => (x.id === id ? { ...x, mistake: !x.mistake } : x)),
        }));
      },
      removeDaily: (id) =>
        patchMonth((m) => ({ dailyExpenses: m.dailyExpenses.filter((x) => x.id !== id) })),

      setAlinmaTotal: (n) =>
        setState((s) => ({ ...s, alinmaSavings: { ...s.alinmaSavings, total: Math.max(0, n) } })),
      addAlinmaPayment: (p) => {
        setState((s) => {
          const paid = s.alinmaSavings.payments.reduce((a, b) => a + b.amount, 0) + p.amount;
          const left = Math.max(0, s.alinmaSavings.total - paid);
          toast.success("سداد جديد لادخار الإنماء 🏦💚", {
            description: left === 0 ? "مبروك! سددتِ كامل المبلغ 🎊" : `دفعتِ ${p.amount} ر.س — متبقي ${left} ر.س`,
          });
          return {
            ...s,
            alinmaSavings: {
              ...s.alinmaSavings,
              payments: [{ ...p, id: uid() }, ...s.alinmaSavings.payments],
            },
          };
        });
      },
      removeAlinmaPayment: (id) =>
        setState((s) => {
          const p = s.alinmaSavings.payments.find((x) => x.id === id);
          return {
            ...s,
            alinmaSavings: {
              ...s.alinmaSavings,
              payments: s.alinmaSavings.payments.filter((x) => x.id !== id),
              borrows: (s.alinmaSavings.borrows ?? []).map((b) =>
                p?.borrowId && b.id === p.borrowId
                  ? { ...b, paidAmount: Math.max(0, (b.paidAmount ?? 0) - p.amount) }
                  : b,
              ),
            },
          };
        }),
      addAlinmaBorrow: (b) => {
        toast.warning("سحبتِ من ادخار الإنماء 💸", { description: `${b.amount} ر.س — ${b.reason}` });
        setState((s) => ({
          ...s,
          alinmaSavings: {
            ...s.alinmaSavings,
            total: Math.max(0, s.alinmaSavings.total + b.amount),
            borrows: [{ ...b, id: uid() }, ...(s.alinmaSavings.borrows ?? [])],
          },
        }));
      },
      removeAlinmaBorrow: (id) =>
        setState((s) => {
          const item = (s.alinmaSavings.borrows ?? []).find((x) => x.id === id);
          return {
            ...s,
            alinmaSavings: {
              ...s.alinmaSavings,
              total: Math.max(0, s.alinmaSavings.total - (item?.amount ?? 0)),
              borrows: (s.alinmaSavings.borrows ?? []).filter((x) => x.id !== id),
            },
          };
        }),
      payAlinmaBorrow: (borrowId, amount, date) =>
        setState((s) => {
          const list = s.alinmaSavings.borrows ?? [];
          const b = list.find((x) => x.id === borrowId);
          if (!b || amount <= 0) return s;
          const already = b.paidAmount ?? 0;
          const pay = Math.min(amount, Math.max(0, b.amount - already));
          if (pay <= 0) return s;
          const nowPaid = already + pay;
          const day = date || new Date().toISOString().slice(0, 10);
          if (nowPaid >= b.amount) {
            toast.success("انتقلت للمسدّد 🎉", { description: `${b.reason} — سُدّدت بالكامل 💚` });
          } else {
            toast.success("قسط جديد للإنماء 💪", {
              description: `${b.reason} — دفعتِ ${pay} ر.س، متبقي ${b.amount - nowPaid} ر.س`,
            });
          }
          return {
            ...s,
            alinmaSavings: {
              ...s.alinmaSavings,
              borrows: list.map((x) => (x.id === borrowId ? { ...x, paidAmount: nowPaid } : x)),
              payments: [
                { id: uid(), amount: pay, date: day, note: b.reason, borrowId },
                ...s.alinmaSavings.payments,
              ],
            },
          };
        }),

      carryFromPrevMonth: () =>
        setState((s) => {
          const prevKey = shiftMonth(s.currentMonth, -1);
          const prev = s.months[prevKey];
          if (!prev) {
            toast.error("ما فيه شهر سابق مسجّل 🌷");
            return s;
          }
          const cur = s.months[s.currentMonth] ?? emptyMonth(prev.income);
          const haveUrgent = new Set(cur.urgent.map((x) => x.name));
          const haveWish = new Set(cur.postponable.map((x) => x.name));
          const addUrgent = prev.urgent
            .filter((x) => x.installment && x.installment.monthsPaid < x.installment.monthsTotal && !haveUrgent.has(x.name))
            .map((x) => ({ ...x, id: uid(), paid: false, carried: true }));
          const addWish = (prev.postponable ?? [])
            .filter((x) => !x.bought && !haveWish.has(x.name))
            .map((x) => ({ ...x, id: uid(), carried: true }));
          const count = addUrgent.length + addWish.length;
          if (count === 0) toast.info("كل شي منقول ومحدّث ✨");
          else toast.success(`تم ترحيل ${count} عنصر من ${monthLabel(prevKey)} 💚`);
          const months = {
            ...s.months,
            [s.currentMonth]: {
              ...cur,
              urgent: [...addUrgent, ...cur.urgent],
              postponable: [...addWish, ...cur.postponable],
            },
          };
          return { ...s, months: syncAllMonths(months) };
        }),

      resetAlinma: () =>
        setState((s) => ({ ...s, alinmaSavings: { total: 0, payments: [], borrows: [] } })),



      setCurrentMonth: (m) =>
        setState((s) => {
          let months = s.months[m]
            ? s.months
            : { ...s.months, [m]: carryMonth(s.months[shiftMonth(m, -1)] ?? s.months[s.currentMonth]) };
          // حدّث الأقساط المرحّلة من الشهر السابق حتى لو كان الشهر موجودًا مسبقًا
          const prevKey = shiftMonth(m, -1);
          if (months[prevKey]) months = syncCarriedForward(months, prevKey);
          return { ...s, currentMonth: m, months };
        }),
      goPrevMonth: () => {
        const next = shiftMonth(state.currentMonth, -1);
        setState((s) => {
          let months = s.months[next] ? s.months : { ...s.months, [next]: emptyMonth(cm.income) };
          const prevKey = shiftMonth(next, -1);
          if (months[prevKey]) months = syncCarriedForward(months, prevKey);
          return { ...s, currentMonth: next, months };
        });
      },
      goNextMonth: () => {
        const next = shiftMonth(state.currentMonth, 1);
        setState((s) => ({
          ...s,
          currentMonth: next,
          months: s.months[next]
            ? syncCarriedForward(s.months, s.currentMonth)
            : { ...s.months, [next]: carryMonth(s.months[s.currentMonth]) },
        }));

      },

      setIncome: (n) => patchMonth({ income: Math.max(0, n) }),

      addIncomeSource: (s) =>
        patchMonth((m) => {
          const incomeSources = [...m.incomeSources, { ...s, id: uid() }];
          return { incomeSources, income: incomeSources.reduce((a, b) => a + b.amount, 0) };
        }),
      updateIncomeSource: (id, patch) =>
        patchMonth((m) => {
          const incomeSources = m.incomeSources.map((x) => (x.id === id ? { ...x, ...patch } : x));
          return { incomeSources, income: incomeSources.reduce((a, b) => a + b.amount, 0) };
        }),
      removeIncomeSource: (id) =>
        patchMonth((m) => {
          const incomeSources = m.incomeSources.filter((x) => x.id !== id);
          return { incomeSources, income: incomeSources.reduce((a, b) => a + b.amount, 0) };
        }),
      toggleIncomeReceived: (id) =>
        patchMonth((m) => {
          const item = m.incomeSources.find((x) => x.id === id);
          if (item && !item.received) toast.success("نزل رصيدك! 💰", { description: `${item.name} — ${item.amount} ر.س` });
          return { incomeSources: m.incomeSources.map((x) => (x.id === id ? { ...x, received: !x.received } : x)) };
        }),


      addExtraIncome: (e) => {
        toast.success("رصيد جديد أضيف! 💰", { description: `${e.source} — ${e.amount} ر.س` });
        patchMonth((m) => ({ extraIncome: [{ ...e, id: uid() }, ...m.extraIncome] }));
      },
      removeExtraIncome: (id) =>
        patchMonth((m) => ({ extraIncome: m.extraIncome.filter((x) => x.id !== id) })),

      addUrgent: (e) => patchMonth((m) => ({ urgent: [{ ...e, id: uid() }, ...m.urgent] })),
      updateUrgent: (id, patch) => {
        const before = cm.urgent.find((x) => x.id === id);
        if (before && patch.paid === true && !before.paid) {
          toast.success(pickEncouragement(), { description: `تم سداد: ${before.name}` });
        }
        patchMonth((m) => ({
          urgent: m.urgent.map((x) => (x.id === id ? { ...x, ...patch } : x)),
        }));
      },
      removeUrgent: (id) => patchMonth((m) => ({ urgent: m.urgent.filter((x) => x.id !== id) })),
      payInstallmentMonth: (id) =>
        patchMonth((m) => ({
          urgent: m.urgent.map((x) => {
            if (x.id !== id || !x.installment) return x;
            const next = Math.min(x.installment.monthsTotal, x.installment.monthsPaid + 1);
            if (next > x.installment.monthsPaid) {
              const left = x.installment.monthsTotal - next;
              toast.success("قسط جديد مسدد! 💪", {
                description: left === 0 ? `مبروك! انتهى التقسيط: ${x.name} 🎊` : `${x.name} — متبقي ${left} قسطًا`,
              });
            }
            return { ...x, installment: { ...x.installment, monthsPaid: next } };
          }),
        })),

      addPostponable: (e) => patchMonth((m) => ({ postponable: [{ ...e, id: uid() }, ...m.postponable] })),
      removePostponable: (id) => {
        const item = cm.postponable.find((x) => x.id === id);
        if (item) toast.success("قرار موفق! تخليتِ عن مصروف اختياري 💚", { description: item.name });
        patchMonth((m) => ({ postponable: m.postponable.filter((x) => x.id !== id) }));
      },
      moveToUrgent: (id) => {
        const item = cm.postponable.find((x) => x.id === id);
        if (!item) return;
        patchMonth((m) => ({
          postponable: m.postponable.filter((x) => x.id !== id),
          urgent: [
            {
              id: uid(),
              name: item.name,
              amount: item.amount,
              dueDate: new Date().toISOString().slice(0, 10),
              paid: false,
              notes: item.notes,
            },
            ...m.urgent,
          ],
        }));
      },

      addDebt: (d) => patchMonth((m) => ({ debts: [{ ...d, id: uid(), paid: false }, ...m.debts] })),
      payDebt: (id) => {
        const d = cm.debts.find((x) => x.id === id);
        if (d) toast.success("مبروك! دين أقل وراحة أكثر 🎉", { description: `تم سداد: ${d.creditor}` });
        patchMonth((m) => ({
          debts: m.debts.map((x) =>
            x.id === id ? { ...x, paid: true, paidDate: new Date().toISOString().slice(0, 10) } : x,
          ),
        }));
      },
      removeDebt: (id) => patchMonth((m) => ({ debts: m.debts.filter((x) => x.id !== id) })),

      setWellness: (patch) => setState((s) => ({ ...s, wellness: { ...s.wellness, ...patch } })),
      saveJournalEntry: (e) =>
        setState((s) => {
          const list = s.wellness.journal ?? [];
          const existing = list.find((x) => x.date === e.date);
          const next = existing
            ? list.map((x) => (x.date === e.date ? { ...x, ...e } : x))
            : [{ ...e, id: uid() }, ...list];
          next.sort((a, b) => (a.date < b.date ? 1 : -1));
          return { ...s, wellness: { ...s.wellness, journal: next, mood: e.mood } };
        }),
      removeJournalEntry: (id) =>
        setState((s) => ({
          ...s,
          wellness: { ...s.wellness, journal: (s.wellness.journal ?? []).filter((x) => x.id !== id) },
        })),
      setDailyMetrics: (date, patch) =>
        setState((s) => ({
          ...s,
          wellness: {
            ...s.wellness,
            dailyLogs: { ...(s.wellness.dailyLogs ?? {}), [date]: { ...((s.wellness.dailyLogs ?? {})[date] ?? {}), ...patch } },
          },
        })),
      toggleWellnessItem: (list, id, date) =>
        setState((s) => ({
          ...s,
          wellness: {
            ...s.wellness,
            [list]: s.wellness[list].map((x) => {
              if (x.id !== id) return x;
              const freq = x.freq ?? "daily";
              const day = date ?? todayKey();
              const dates = x.doneDates ?? [];
              const next = dates.includes(day) ? dates.filter((d) => d !== day) : [...dates, day];
              if (freq === "daily") return { ...x, doneDates: next, done: next.includes(todayKey()) };
              const count = next.filter(isThisWeek).length;
              return { ...x, doneDates: next, done: count >= freqTarget(freq) };
            }),
          },
        })),
      logWellnessSession: (list, id, date) =>
        setState((s) => ({
          ...s,
          wellness: {
            ...s.wellness,
            [list]: s.wellness[list].map((x) => {
              if (x.id !== id) return x;
              const freq = x.freq ?? "daily";
              const day = date ?? todayKey();
              const next = [...(x.doneDates ?? []), day];
              const count = next.filter(isThisWeek).length;
              return { ...x, doneDates: next, done: freq === "daily" ? next.includes(todayKey()) : count >= freqTarget(freq) };
            }),
          },
        })),
      undoWellnessSession: (list, id, date) =>
        setState((s) => ({
          ...s,
          wellness: {
            ...s.wellness,
            [list]: s.wellness[list].map((x) => {
              if (x.id !== id) return x;
              const freq = x.freq ?? "daily";
              const day = date ?? todayKey();
              const dates = [...(x.doneDates ?? [])];
              const exact = dates.lastIndexOf(day);
              if (exact >= 0) dates.splice(exact, 1);
              else {
                for (let i = dates.length - 1; i >= 0; i--) {
                  if (isThisWeek(dates[i])) { dates.splice(i, 1); break; }
                }
              }
              const count = dates.filter(isThisWeek).length;
              return { ...x, doneDates: dates, done: freq === "daily" ? dates.includes(todayKey()) : count >= freqTarget(freq) };
            }),
          },
        })),

      addWellnessItem: (list, label, freq) =>
        setState((s) => ({
          ...s,
          wellness: {
            ...s.wellness,
            [list]: [...s.wellness[list], { id: uid(), label, done: false, freq: freq ?? "daily", doneDates: [] }],
          },
        })),
      setWellnessItemFreq: (list, id, freq) =>
        setState((s) => ({
          ...s,
          wellness: {
            ...s.wellness,
            [list]: s.wellness[list].map((x) =>
              x.id === id
                ? { ...x, freq, done: freq === "daily" ? x.done : (x.doneDates ?? []).filter(isThisWeek).length >= freqTarget(freq) }
                : x,
            ),
          },
        })),
      renameWellnessItem: (list, id, label) =>
        setState((s) => ({
          ...s,
          wellness: {
            ...s.wellness,
            [list]: s.wellness[list].map((x) => (x.id === id ? { ...x, label } : x)),
          },
        })),
      removeWellnessItem: (list, id) =>
        setState((s) => ({
          ...s,
          wellness: {
            ...s.wellness,
            [list]: s.wellness[list].filter((x) => x.id !== id),
          },
        })),

      toggleTheme: () => setState((s) => ({ ...s, theme: s.theme === "dark" ? "light" : "dark" })),
      setBudgetSplit: (patch) => setState((s) => ({ ...s, budgetSplit: { ...s.budgetSplit, ...patch } })),

      addSavingsGoal: (g) =>
        setState((s) => ({
          ...s,
          savings: [{ id: uid(), current: g.current ?? 0, ...g }, ...s.savings],
        })),
      updateSavingsGoal: (id, patch) =>
        setState((s) => ({
          ...s,
          savings: s.savings.map((x) => (x.id === id ? { ...x, ...patch } : x)),
        })),
      addToSavings: (id, amount) => {
        if (amount > 0) {
          const g = state.savings.find((x) => x.id === id);
          if (g) toast.success("ادخار موفق! 🏦", { description: `${g.name} — أضفتِ ${amount} ر.س` });
        }
        setState((s) => ({
          ...s,
          savings: s.savings.map((x) =>
            x.id === id ? { ...x, current: Math.max(0, x.current + amount) } : x,
          ),
        }));
      },
      removeSavingsGoal: (id) =>
        setState((s) => ({ ...s, savings: s.savings.filter((x) => x.id !== id) })),

      addPlanItem: (p) =>
        patchMonth((m) => ({ monthlyPlan: [...m.monthlyPlan, { ...p, spent: p.spent ?? 0, id: uid() }] })),
      updatePlanItem: (id, patch) =>
        patchMonth((m) => ({ monthlyPlan: m.monthlyPlan.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      spendOnPlan: (id, amount, date) => {
        const item = cm.monthlyPlan.find((x) => x.id === id);
        if (item && amount > 0) {
          const newSpent = item.spent + amount;
          const remaining = item.amount - newSpent;
          if (remaining < 0) {
            toast.warning(`${item.icon ?? ""} ${item.category}`, {
              description: `تجاوزتِ الميزانية بمقدار ${Math.abs(remaining)} ر.س`,
            });
          } else {
            toast.success(`${item.icon ?? ""} ${item.category}`, {
              description: `صرفتِ ${amount} ر.س — متبقي ${remaining} ر.س`,
            });
          }
        }
        const day = date || new Date().toISOString().slice(0, 10);
        patchMonth((m) => ({
          monthlyPlan: m.monthlyPlan.map((x) =>
            x.id === id
              ? {
                  ...x,
                  spent: Math.max(0, x.spent + amount),
                  logs: [{ id: uid(), date: day, amount }, ...(x.logs ?? [])],
                }
              : x,
          ),
        }));
      },
      removePlanLog: (id, logId) =>
        patchMonth((m) => ({
          monthlyPlan: m.monthlyPlan.map((x) => {
            if (x.id !== id) return x;
            const log = (x.logs ?? []).find((l) => l.id === logId);
            if (!log) return x;
            return {
              ...x,
              spent: Math.max(0, x.spent - log.amount),
              logs: (x.logs ?? []).filter((l) => l.id !== logId),
            };
          }),
        })),
      resetPlanSpent: (id) =>
        patchMonth((m) => ({
          monthlyPlan: m.monthlyPlan.map((x) => (x.id === id ? { ...x, spent: 0, logs: [] } : x)),
        })),
      removePlanItem: (id) =>
        patchMonth((m) => ({ monthlyPlan: m.monthlyPlan.filter((x) => x.id !== id) })),

      addGoal2027: (g) => {
        toast.success("هدف جديد لـ2027 💫", { description: g.title });
        setState((s) => ({ ...s, goals2027: [{ ...g, id: uid(), done: false }, ...(s.goals2027 ?? [])] }));
      },
      updateGoal2027: (id, patch) =>
        setState((s) => ({ ...s, goals2027: (s.goals2027 ?? []).map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      toggleGoal2027: (id) =>
        setState((s) => {
          const g = (s.goals2027 ?? []).find((x) => x.id === id);
          if (g && !g.done) toast.success("تحقق حلم! 🎉", { description: `${g.icon} ${g.title}` });
          return {
            ...s,
            goals2027: (s.goals2027 ?? []).map((x) =>
              x.id === id
                ? { ...x, done: !x.done, doneDate: !x.done ? new Date().toISOString().slice(0, 10) : undefined }
                : x,
            ),
          };
        }),
      addToGoal2027: (id, amount) =>
        setState((s) => ({
          ...s,
          goals2027: (s.goals2027 ?? []).map((x) =>
            x.id === id ? { ...x, saved: Math.max(0, (x.saved ?? 0) + amount) } : x,
          ),
        })),
      removeGoal2027: (id) =>
        setState((s) => ({ ...s, goals2027: (s.goals2027 ?? []).filter((x) => x.id !== id) })),

      /** إضافة المبلغ الشهري لكل حلم تلقائيًا مرة واحدة في الشهر، مع ربطه بادخار الإنماء */
      autoFundGoals: () =>
        setState((s) => {
          const month = s.currentMonth;
          const today = new Date().toISOString().slice(0, 10);
          const list = s.goals2027 ?? [];
          let funded = 0;
          let alinmaAmount = 0;
          const goals2027 = list.map((g) => {
            const monthly = g.monthly ?? 0;
            if (g.done || monthly <= 0 || g.lastFunded === month) return g;
            const saved = Math.min(g.target ?? Infinity, (g.saved ?? 0) + monthly);
            funded += 1;
            if (g.fromAlinma) alinmaAmount += monthly;
            const reached = g.target ? saved >= g.target : false;
            return {
              ...g,
              saved,
              lastFunded: month,
              done: reached ? true : g.done,
              doneDate: reached ? today : g.doneDate,
            };
          });
          if (funded === 0) return s;
          const alinmaSavings =
            alinmaAmount > 0
              ? {
                  ...s.alinmaSavings,
                  payments: [
                    { id: uid(), amount: alinmaAmount, date: today, note: `ادخار أحلام ${monthLabel(month)} 💫` },
                    ...s.alinmaSavings.payments,
                  ],
                }
              : s.alinmaSavings;
          toast.success(`تم ادخار ${funded} حلم لهذا الشهر 💫`, {
            description: alinmaAmount > 0 ? `منها ${alinmaAmount} ر.س من ادخار الإنماء 🏦` : undefined,
          });
          return { ...s, goals2027, alinmaSavings };
        }),


      claimReward: (note) => {
        toast.success("مبروك! تستحقين هذي المكافأة 🎁✨", { description: note || "التزامك رائع هذا الشهر" });
        patchMonth({ rewardClaimed: true, rewardNote: note });
      },
      unclaimReward: () => patchMonth({ rewardClaimed: false, rewardNote: undefined }),
    };
  }, [state, today]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

export function formatSAR(n: number) {
  return new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 0 }).format(n) + " ر.س";
}
