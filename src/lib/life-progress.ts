import type { WellnessItem, WellnessListKey, WellnessState } from "./store";

export const CARE_KEYS: WellnessListKey[] = ["skinCare", "hairCare", "skinWeekly", "hairWeekly", "habits"];
export const LIFE_KEYS: WellnessListKey[] = [...CARE_KEYS, "worship"];
export const SAVINGS_NAME = "ادخار ٥٬٠٠٠ خلال ستة أشهر";
export const SAVINGS_START = "2027-01";
export const SAVINGS_TARGET = 5000;
export const SAVINGS_MONTHS = 6;
export function shiftDay(date: string, days: number) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export function startOfWeek(date: string) {
  const d = new Date(`${date}T12:00:00Z`);
  return shiftDay(date, -((d.getUTCDay() + 1) % 7));
}
export function doneOn(item: WellnessItem, date: string) {
  if ((item.freq ?? "daily") === "daily") return (item.doneDates ?? []).includes(date);
  const from = startOfWeek(date);
  const to = shiftDay(from, 6);
  return new Set((item.doneDates ?? []).filter(d => d >= from && d <= to)).size >= (item.freq === "twice" ? 2 : 1);
}
export function lifeScore(wellness: WellnessState, keys: WellnessListKey[], date: string) {
  const items = keys.flatMap(key => wellness[key] ?? []);
  const done = items.filter(item => doneOn(item, date)).length;
  return { done, total: items.length, pct: items.length ? Math.round(done / items.length * 100) : 0 };
}
export function periodProgress(items: WellnessItem[], from: string, to: string) {
  let done = 0, target = 0;
  for (const item of items) {
    const dates = new Set((item.doneDates ?? []).filter(d => d >= from && d <= to));
    if ((item.freq ?? "daily") === "daily") {
      target += Math.round((Date.parse(to) - Date.parse(from)) / 86400000) + 1;
      done += dates.size;
    } else {
      const perWeek = item.freq === "twice" ? 2 : 1;
      for (let week = startOfWeek(from); week <= to; week = shiftDay(week, 7)) {
        target += perWeek;
        done += Math.min(perWeek, [...dates].filter(d => d >= week && d <= shiftDay(week, 6)).length);
      }
    }
  }
  return { done, target, pct: target ? Math.min(100, Math.round(done / target * 100)) : 0 };
}
export function savingsSchedule(current: number) {
  const targetCents = SAVINGS_TARGET * 100;
  const base = Math.floor(targetCents / SAVINGS_MONTHS);
  return Array.from({ length: SAVINGS_MONTHS }, (_, i) => {
    const cents = base + (i < targetCents % SAVINGS_MONTHS ? 1 : 0);
    const cumulative = base * (i + 1) + Math.min(i + 1, targetCents % SAVINGS_MONTHS);
    return { month: `2027-${String(i + 1).padStart(2, "0")}`, amount: cents / 100, cumulative: cumulative / 100, complete: Math.round(current * 100) >= cumulative };
  });
}
