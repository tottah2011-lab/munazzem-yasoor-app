import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, PiggyBank } from "lucide-react";
import { Card, SectionTitle } from "./AppShell";
import { formatSAR, monthLabel, useStore } from "@/lib/store";
import { SAVINGS_MONTHS, SAVINGS_NAME, SAVINGS_START, SAVINGS_TARGET, savingsSchedule } from "@/lib/life-progress";

export function SavingsHomeCard() {
  const { savings } = useStore();
  const goal = savings.find(g => g.name === SAVINGS_NAME && g.target === SAVINGS_TARGET);
  const current = goal?.current ?? 0;
  return <Link to="/savings" className="mt-4 block rounded-[24px] border border-primary/20 bg-primary/5 p-5" aria-label="هدف ادخار ٥٬٠٠٠ ريال خلال ستة أشهر">
    <div className="flex items-center gap-4"><span className="grid h-20 w-20 shrink-0 place-items-center rounded-[24px] bg-primary/15 text-primary"><PiggyBank className="h-10 w-10" strokeWidth={1.6} /></span><div className="min-w-0 flex-1"><p className="text-xs text-muted-foreground">هدف ادخاري · يناير — يونيو ٢٠٢٧</p><h2 className="mt-1 text-2xl font-black text-primary">{formatSAR(SAVINGS_TARGET)}</h2><p className="mt-1 text-xs">خلال ٦ أشهر · حوالي ٨٣٣٫٣٣ ريال شهريًا</p></div><ArrowLeft className="h-4 w-4 shrink-0 text-primary" /></div>
    <div className="mt-4 flex justify-between text-xs"><span>ادخرتِ {formatSAR(current)}</span><strong>{Math.min(100, Math.round(current / SAVINGS_TARGET * 100))}%</strong></div>
    <div className="mt-2 h-2 overflow-hidden rounded-full bg-primary/10"><div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, current / SAVINGS_TARGET * 100)}%` }} /></div>
  </Link>;
}
export function SavingsJourney() {
  const { savings, addSavingsGoal, updateSavingsGoal } = useStore();
  const goal = savings.find(g => g.name === SAVINGS_NAME && g.target === SAVINGS_TARGET);
  const current = goal?.current ?? 0;
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const schedule = savingsSchedule(current);
  const todayMonth = new Date().toISOString().slice(0, 7);
  const elapsed = schedule.filter(row => row.month <= todayMonth).length;
  const expected = schedule[elapsed - 1]?.cumulative ?? 0;
  const remaining = Math.max(0, SAVINGS_TARGET - current);
  const deposit = () => {
    const n = Number(amount);
    if (!Number.isFinite(n) || n <= 0 || n > remaining) { setError(`أدخلي مبلغًا أكبر من صفر ولا يتجاوز المتبقي ${formatSAR(remaining)}.`); return; }
    const rounded = Math.round(n * 100) / 100;
    if (rounded <= 0) { setError("أقل مبلغ للتسجيل ٠٫٠١ ريال."); return; }
    const entry = { id: crypto.randomUUID(), date: new Date().toISOString().slice(0, 10), amount: rounded };
    if (goal) updateSavingsGoal(goal.id, { current: Math.round((current + rounded) * 100) / 100, deposits: [...(goal.deposits ?? []), entry] });
    else addSavingsGoal({ name: SAVINGS_NAME, target: SAVINGS_TARGET, current: rounded, startMonth: SAVINGS_START, durationMonths: SAVINGS_MONTHS, deposits: [entry] });
    setAmount(""); setError("");
  };
  return <>
    <Card className="text-center bg-primary/5"><span className="mx-auto grid h-24 w-24 place-items-center rounded-[28px] bg-primary/15 text-primary"><PiggyBank className="h-12 w-12" /></span><h2 className="mt-4 text-xl font-black">{formatSAR(SAVINGS_TARGET)} في ٦ أشهر</h2><p className="mt-2 text-xs text-muted-foreground">من يناير إلى يونيو ٢٠٢٧</p><p className="mt-4 text-3xl font-black text-primary">{Math.min(100, Math.round(current / SAVINGS_TARGET * 100))}%</p><p className="mt-2 text-xs">المدخر {formatSAR(current)} · المتبقي {formatSAR(remaining)}</p><div className="mt-4 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary" style={{ width: `${Math.min(100, current / SAVINGS_TARGET * 100)}%` }} /></div></Card>
    <p className="mt-3 rounded-2xl bg-muted/40 p-3 text-xs leading-6">{remaining === 0 ? "وصلتِ لهدفك، أحسنتِ!" : elapsed === 0 ? "خطة جاهزة تبدأ في يناير. يمكنكِ تسجيل أي مبلغ ادخرتِه فعلًا من الآن." : current >= expected ? "أنتِ على المسار المقترح لهذا الشهر." : `للوصول للمستهدف حتى نهاية هذا الشهر، ينقصك ${formatSAR(expected - current)}.`}</p>
    <SectionTitle>سجلي مبلغًا ادخرتِه فعلًا</SectionTitle>
    {remaining > 0 && <Card><form onSubmit={e => { e.preventDefault(); deposit(); }} className="space-y-3"><label className="block text-xs font-bold">مبلغ الادخار<input aria-label="مبلغ الادخار" type="number" min="0.01" max={remaining} step="0.01" value={amount} onChange={e => setAmount(e.target.value)} required className="mt-2 w-full rounded-xl border border-border bg-card p-3 text-sm" /></label>{error && <p role="alert" className="text-xs text-destructive">{error}</p>}<button className="w-full rounded-xl bg-primary py-3 text-xs font-bold text-primary-foreground">تسجيل الادخار</button></form></Card>}
    <p className="mt-2 text-[11px] leading-6 text-muted-foreground">تسجيل متابعة فقط، وليس تحويلًا بنكيًا. لا نخصم مبلغًا تلقائيًا من مصروفك الشهري أو سداد الإنماء.</p>
    <SectionTitle>خطتك الشهرية</SectionTitle><Card className="divide-y divide-border">{schedule.map(row => <div key={row.month} className="flex justify-between gap-3 py-3 text-xs"><div><p className="font-bold">{monthLabel(row.month)}</p><p className="mt-1 text-[10px] text-muted-foreground">المستهدف التراكمي {formatSAR(row.cumulative)}</p></div><div className="text-left"><p className="font-bold">{formatSAR(row.amount)}</p><p className={`mt-1 text-[10px] ${row.complete ? "text-success" : "text-muted-foreground"}`}>{row.complete ? "تم بلوغ المستهدف" : "مخطط"}</p></div></div>)}</Card>
    {(goal?.deposits ?? []).length > 0 && <><SectionTitle>سجل الادخار</SectionTitle><Card className="space-y-3">{[...(goal?.deposits ?? [])].reverse().map(entry => <div key={entry.id} className="flex items-center justify-between gap-3 text-xs"><div><p className="font-bold">{formatSAR(entry.amount)}</p><p className="mt-1 text-muted-foreground">{entry.date}</p></div><button className="rounded-xl bg-muted px-3 py-2" aria-label={`إلغاء ادخار ${entry.amount} بتاريخ ${entry.date}`} onClick={() => goal && updateSavingsGoal(goal.id, { current: Math.round(Math.max(0, current - entry.amount) * 100) / 100, deposits: (goal.deposits ?? []).filter(d => d.id !== entry.id) })}>إلغاء</button></div>)}</Card></>}
  </>;
}
