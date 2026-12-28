import { describe, it, expect } from "vitest";
import { LIFE_KEYS, periodProgress, savingsSchedule } from "../lib/life-progress";
import { completedLessonIds, LESSON_PREFIX } from "../lib/design-lessons";
describe("العناية والعبادات", () => {
  it("يستبعد الدايت والتعلم من العناية ويشمل العبادات", () => {
    expect(LIFE_KEYS).toEqual(["skinCare", "hairCare", "skinWeekly", "hairWeekly", "habits", "worship"]);
  });
  it("يحسب الإنجاز اليومي دون تكرار التاريخ أو احتساب المستقبل", () => {
    expect(periodProgress([{ id: "a", label: "ترطيب", done: false, doneDates: ["2027-01-01", "2027-01-01", "2027-01-04"] }], "2027-01-01", "2027-01-02")).toEqual({ done: 1, target: 2, pct: 50 });
  });
  it("يحسب هدف الجلسات مرتين أسبوعيًا ويحد الإنجاز بالهدف", () => {
    expect(periodProgress([{ id: "a", label: "ماسك", done: false, freq: "twice", doneDates: ["2027-01-02", "2027-01-03", "2027-01-04"] }], "2027-01-02", "2027-01-08")).toEqual({ done: 2, target: 2, pct: 100 });
  });
});
describe("هدف الادخار", () => {
  it("يقسم خمسة آلاف بالضبط على يناير إلى يونيو دون فقد التقريب", () => {
    const rows = savingsSchedule(0);
    expect(rows.map(r => r.month)).toEqual(["2027-01", "2027-02", "2027-03", "2027-04", "2027-05", "2027-06"]);
    expect(Math.round(rows.reduce((sum, r) => sum + r.amount, 0) * 100)).toBe(500000);
    expect(rows[5]?.cumulative).toBe(5000);
  });
  it("لا يعلن اكتمال هدف شهري إلا بالمبلغ المسجل", () => {
    expect(savingsSchedule(833.33)[0]?.complete).toBe(false);
    expect(savingsSchedule(833.34)[0]?.complete).toBe(true);
    expect(savingsSchedule(5000).every(r => r.complete)).toBe(true);
  });
});
describe("تعلّم التصميم", () => {
  it("يحسب الدروس المعروفة فقط مرة واحدة دون الخلط مع إنجازات سابقة", () => {
    expect([...completedLessonIds([{ label: "قرأت كتابًا" }, { label: LESSON_PREFIX + "space" }, { label: LESSON_PREFIX + "space" }])]).toEqual(["space"]);
  });
});
