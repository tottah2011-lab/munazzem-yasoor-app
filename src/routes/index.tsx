import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { AlertCircle, ArrowLeft, CalendarClock, CalendarX2, Check, Gift, Heart, PiggyBank, Sparkles, Wallet, Zap } from "lucide-react";
import { AppShell, Card, SectionTitle } from "@/components/AppShell";
import { formatSAR, freqTarget, isDoneToday, isThisWeek, monthLabel, useStore, type WellnessItem } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "الرئيسية — منظم مصاريفي" },
      { name: "description", content: "ملخص هادئ وواضح لدخلك والتزاماتك وتقدمك الشهري." },
      { property: "og:title", content: "الرئيسية — منظم مصاريفي" },
      { property: "og:description", content: "لوحة تحكم شهرية شاملة لأموالك." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const {
    income, totalIncome, extrasTotal, urgent, dailyExpenses, currentMonth, rewardClaimed,
    isLate, daysLate, paymentDueDate, alinmaSavings, monthlyPlan, incomeSources, toggleIncomeReceived, wellness,
  } = useStore();

  const alinmaPaid = alinmaSavings.payments.reduce((s, p) => s + p.amount, 0);
  const alinmaLeft = Math.max(0, alinmaSavings.total - alinmaPaid);



  const totals = useMemo(() => {
    const installments = urgent.filter((x) => x.installment && x.installment.monthsTotal > 0);
    const commitments = urgent.filter((x) => !x.installment || x.installment.monthsTotal === 0);
    const installmentMonthly = installments.reduce((s, e) => s + e.amount, 0);
    const installmentLeft = installments.reduce(
      (s, e) => s + Math.max(0, e.installment!.monthsTotal - e.installment!.monthsPaid) * e.amount,
      0,
    );
    const commitmentsTotal = commitments.reduce((s, e) => s + e.amount, 0);
    const emergencyTotal = dailyExpenses.reduce((s, e) => s + e.amount, 0);
    const randomTotal = dailyExpenses.filter((d) => d.mistake).reduce((s, e) => s + e.amount, 0);
    // الرغبات لا تُحسب من الدخل، والدخل الإضافي يُعتبر ادخارًا
    const spend = installmentMonthly + commitmentsTotal + emergencyTotal;
    const remaining = totalIncome - spend;
    const usedPct = Math.min(100, Math.round((spend / Math.max(totalIncome, 1)) * 100));
    return {
      installmentMonthly, installmentLeft, commitmentsTotal, emergencyTotal, randomTotal, remaining, usedPct,
    };
  }, [totalIncome, urgent, dailyExpenses]);

  const pieData = [
    { name: "تقسيط", value: totals.installmentMonthly, color: "var(--chart-1)" },
    { name: "التزامات", value: totals.commitmentsTotal, color: "var(--chart-2)" },
    { name: "صرف طارئ", value: totals.emergencyTotal, color: "var(--chart-4)" },
    { name: "المتبقي", value: Math.max(0, totals.remaining), color: "var(--chart-3)" },
  ].filter((d) => d.value > 0);

  const tips: { icon: typeof Sparkles; text: string; tone: string }[] = [];
  if (isLate)
    tips.push({ icon: CalendarX2, text: `تأخرتِ ${daysLate} يوم عن موعد السداد (1 من الشهر) — سدّدي التزاماتك اليوم 💗`, tone: "text-destructive" });
  if (totals.remaining < 0) tips.push({ icon: AlertCircle, text: "تجاوزتِ ميزانيتك! قلّلي من الصرف العشوائي.", tone: "text-destructive" });
  if (totals.randomTotal > 0)
    tips.push({ icon: Zap, text: `عندك ${formatSAR(totals.randomTotal)} صرف عشوائي هالشهر — راقبيه ✨`, tone: "text-warning" });
  if (urgent.some((u) => !u.paid))
    tips.push({ icon: Wallet, text: "لديك التزامات غير مدفوعة، ابدئي بها أولًا.", tone: "text-primary" });
  if (rewardClaimed)
    tips.push({ icon: Gift, text: "استلمتِ مكافأتك هذا الشهر! تستاهلين 🎁", tone: "text-warning" });
  if (tips.length === 0)
    tips.push({ icon: Sparkles, text: "أحسنتِ! أموالك تحت السيطرة هذا الشهر 💚", tone: "text-success" });

  const progress = useMemo(() => {
    const installments = urgent.filter((x) => x.installment && x.installment.monthsTotal > 0);
    const monthsTotal = installments.reduce((s, e) => s + e.installment!.monthsTotal, 0);
    const monthsPaid = installments.reduce((s, e) => s + e.installment!.monthsPaid, 0);
    const paidCount = urgent.filter((u) => u.paid).length;
    const planBudget = monthlyPlan.reduce((s, p) => s + p.amount, 0);
    const planSpent = monthlyPlan.reduce((s, p) => s + p.spent, 0);
    const pctOf = (a: number, b: number) => (b > 0 ? Math.min(100, Math.round((a / b) * 100)) : 0);
    return [
      { label: "الميزانية", pct: totals.usedPct, color: "var(--chart-1)" },
      { label: "الالتزامات", pct: pctOf(paidCount, urgent.length), color: "var(--chart-2)" },
      { label: "التقسيط", pct: pctOf(monthsPaid, monthsTotal), color: "var(--chart-4)" },
      { label: "الإنماء", pct: pctOf(alinmaPaid, alinmaSavings.total), color: "var(--chart-3)" },
      { label: "الخطة", pct: pctOf(planSpent, planBudget), color: "var(--chart-1)" },
    ];
  }, [urgent, monthlyPlan, totals, alinmaPaid, alinmaSavings.total, extrasTotal, totalIncome]);

  const weekly = useMemo(() => {
    const now = new Date();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const weeksLeft = Math.max(1, Math.ceil((daysInMonth - now.getDate() + 1) / 7));
    const allowance = Math.max(0, Math.round(totals.remaining / weeksLeft));
    const spent = dailyExpenses.filter((d) => isThisWeek(d.date)).reduce((s, d) => s + d.amount, 0);
    const pct = Math.min(100, Math.round((spent / Math.max(allowance, 1)) * 100));
    return { allowance, spent, pct, weeksLeft, over: spent > allowance };
  }, [totals.remaining, dailyExpenses]);

  const doneInstallments = useMemo(
    () =>
      urgent.filter(
        (x) => x.installment && x.installment.monthsTotal > 0 && x.installment.monthsPaid >= x.installment.monthsTotal,
      ),
    [urgent],
  );

  // 🎀 بطاقة اليوم — تتبدّل كل يوم بشكل تلقائي
  const dailyCard = useMemo(() => {
    const cards = [
      { emoji: "🌷", title: "همسة اليوم", text: "كل ريال توفّرينه اليوم هو راحة بال بكرة." },
      { emoji: "🫧", title: "تحدي اليوم", text: "جربي يوم بدون أي صرف عشوائي — تقدرين!" },
      { emoji: "🌙", title: "تذكير حلو", text: "الميزانية مو حرمان… هي اختيار للي يستاهل." },
      { emoji: "🍰", title: "دلال بحساب", text: "خصّصي مبلغ صغير لدلعك، وخليه مخطط له." },
      { emoji: "🦋", title: "خطوة صغيرة", text: "راجعي خطة الإنفاق دقيقة وحدة بس — يفرق." },
      { emoji: "💎", title: "قيمة", text: "اسألي نفسك: بأحتاجه بعد أسبوع؟ إذا لا، أجّليه." },
      { emoji: "🎠", title: "فرح", text: "احتفلي بأي التزام سددتيه، مهما كان صغير 💗" },
    ];
    const idx = Math.floor(Date.now() / 86400000) % cards.length;
    return cards[idx];
  }, []);

  // 🌸 التزام العناية: اليوم + تقييم آخر 3 شهور
  const care = useMemo(() => {
    const lists = Object.values(wellness).filter(Array.isArray) as WellnessItem[][];
    const items = lists.flat().filter((i) => i && typeof i.label === "string");
    const todayTotal = items.length;
    const todayDone = items.filter(isDoneToday).length;
    const todayPct = todayTotal > 0 ? Math.round((todayDone / todayTotal) * 100) : 0;

    const now = new Date();
    const months = [2, 1, 0].map((back) => {
      const d = new Date(now.getFullYear(), now.getMonth() - back, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      const elapsedDays = back === 0 ? now.getDate() : daysInMonth;
      let expected = 0;
      let actual = 0;
      for (const i of items) {
        const freq = i.freq ?? "daily";
        const weeks = Math.max(1, Math.ceil(elapsedDays / 7));
        expected += freq === "daily" ? elapsedDays : freqTarget(freq) * weeks;
        actual += (i.doneDates ?? []).filter((x) => x.startsWith(key)).length;
      }
      const pct = expected > 0 ? Math.min(100, Math.round((actual / expected) * 100)) : 0;
      return { key, label: monthLabel(key), pct };
    });

    return { todayDone, todayTotal, todayPct, months };
  }, [wellness]);

  // 💜 مصاريف الشهر المدفوعة فقط (اسم + تاريخ + مبلغ)
  const monthExpenses = useMemo(() => {
    const rows = [
      ...urgent
        .filter((u) => (u.installment && u.installment.monthsTotal > 0 ? u.installment.monthsPaid > 0 : u.paid))
        .map((u) => ({
          id: u.id,
          name: u.name,
          date: u.dueDate,
          amount: u.amount,
          kind: u.installment && u.installment.monthsTotal > 0 ? "قسط مدفوع" : "التزام مدفوع",
        })),
      ...dailyExpenses.map((d) => ({
        id: d.id,
        name: d.name,
        date: d.date,
        amount: d.amount,
        kind: d.mistake ? "صرف عشوائي" : "صرف طارئ",
      })),
    ].sort((a, b) => (a.date < b.date ? 1 : -1));
    const total = rows.reduce((s, r) => s + r.amount, 0);
    return { rows, total, over: total > totalIncome };
  }, [urgent, dailyExpenses, totalIncome]);





  return (
    <AppShell title="الرئيسية" subtitle={`${monthLabel(currentMonth)} · دخلك ${formatSAR(totalIncome)}`}>
      <div className="rounded-[24px] gradient-primary p-5 text-primary-foreground shadow-soft">
        <p className="text-xs opacity-90">المتبقي لهذا الشهر</p>
        <p className="mt-1 text-3xl font-black tracking-tight">{formatSAR(totals.remaining)}</p>
        <div className="mt-4">
          <div className="flex items-center justify-between text-[11px] opacity-90">
            <span>استخدام الميزانية</span>
            <span>{totals.usedPct}%</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-primary-foreground/20">
            <div className="h-full rounded-full bg-primary-foreground transition-all" style={{ width: `${totals.usedPct}%` }} />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3 text-xs">
          <div className="flex gap-4">
            <div>
              <p className="opacity-80">الراتب</p>
              <p className="font-bold">{formatSAR(income)}</p>
            </div>
            {extrasTotal > 0 && (
              <div>
                <p className="opacity-80">ادخار إضافي</p>
                <p className="font-bold">{formatSAR(extrasTotal)}</p>
              </div>
            )}
          </div>
          <Link to="/settings" className="flex items-center gap-1 rounded-full bg-primary-foreground/10 px-3 py-1.5 font-medium">
            تعديل <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <SectionTitle>دخلي هذا الشهر</SectionTitle>
      <Card className="divide-y divide-border/60 p-0 px-4">
        {incomeSources.map((s) => {
          const arrived = s.received || new Date().getDate() >= s.day;
          return (
            <button key={s.id} onClick={() => toggleIncomeReceived(s.id)} className="flex w-full items-center gap-3 py-3 text-right">
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-xs font-bold ${s.received ? "bg-success/10 text-success" : "bg-primary/10 text-primary"}`}>
                {s.received ? <Check className="h-4 w-4" /> : s.day}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold">{s.name}</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">{s.received ? "تم الاستلام" : arrived ? "حان موعد الاستلام" : `ينزل يوم ${s.day}`}</p>
              </div>
              <p className="shrink-0 text-sm font-bold">{formatSAR(s.amount)}</p>
            </button>
          );
        })}
      </Card>



      <Card className={`mt-3 flex items-center gap-3 p-3 ${isLate ? "border-destructive/30 bg-destructive/5" : ""}`}>
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${isLate ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>
          <CalendarClock className="h-4 w-4" strokeWidth={1.8} />
        </span>
        <div className="min-w-0 text-xs">
          <p className="font-bold">السداد يوم 1 من كل شهر</p>
          <p className={`mt-0.5 ${isLate ? "text-destructive" : "text-muted-foreground"}`}>
            {isLate ? `تأخرتِ ${daysLate} يوم عن ${paymentDueDate}` : `الاستحقاق ${paymentDueDate}`}
          </p>
        </div>
      </Card>

      <SectionTitle>عنايتي</SectionTitle>
      <Link to="/wellness" className="glass block rounded-[22px] p-4 transition hover:border-primary/30">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <Heart className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold">إنجاز اليوم</p>
              <p className="text-xs font-bold text-primary">{care.todayPct}%</p>
            </div>
            <p className="mt-0.5 text-[11px] text-muted-foreground">{care.todayDone} من {care.todayTotal} مهمة</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${care.todayPct}%` }} />
            </div>
          </div>
          <ArrowLeft className="h-4 w-4 shrink-0 text-muted-foreground" />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-border/60 pt-3">
          {care.months.map((m) => (
            <div key={m.key} className="text-center">
              <p className="text-[9px] text-muted-foreground">{m.label}</p>
              <p className="mt-0.5 text-sm font-bold">{m.pct}%</p>
            </div>
          ))}
        </div>
      </Link>


      {doneInstallments.length > 0 && (
        <Card className="mt-4 border-success/20 bg-success/5">
          <div className="flex items-center gap-2 text-success">
            <Check className="h-4 w-4" />
            <p className="text-sm font-bold">اكتمل {doneInstallments.length} تقسيط</p>
          </div>
          <div className="mt-3 space-y-2">
            {doneInstallments.map((x) => (
              <div key={x.id} className="flex items-center justify-between rounded-2xl bg-card px-3 py-2 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-bold">{x.name}</p>
                  <p className="text-muted-foreground">{x.installment!.monthsTotal} شهر × {formatSAR(x.amount)}</p>
                </div>
                <p className="shrink-0 font-bold text-success">مسدد بالكامل</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3">
        <StatCard label="التقسيط الشهري" value={formatSAR(totals.installmentMonthly)} icon={CalendarClock} to="/expenses" tone="bg-info/10 text-info" />
        <StatCard label="التزامات شهرية" value={formatSAR(totals.commitmentsTotal)} icon={Wallet} to="/expenses" tone="bg-primary/10 text-primary" />
        <StatCard label="صرف طارئ" value={formatSAR(totals.emergencyTotal)} icon={Zap} to="/expenses" tone="bg-warning/10 text-warning" />
        <StatCard label="متبقي سداد الإنماء" value={formatSAR(alinmaLeft)} icon={PiggyBank} to="/expenses" tone="bg-success/10 text-success" />
      </div>

      <SectionTitle>المصاريف المدفوعة</SectionTitle>
      <Card className={monthExpenses.over ? "border-destructive/30 bg-destructive/5" : ""}>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] text-muted-foreground">المدفوع في {monthLabel(currentMonth)}</p>
            <p className={`mt-1 text-2xl font-black ${monthExpenses.over ? "text-destructive" : "text-info"}`}>{formatSAR(monthExpenses.total)}</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-[10px] font-bold ${monthExpenses.over ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success"}`}>
            {monthExpenses.over ? "تجاوز الدخل" : "ضمن الدخل"}
          </span>
        </div>
        {monthExpenses.rows.length === 0 ? (
          <p className="py-4 text-center text-xs text-muted-foreground">لا توجد مصاريف مدفوعة هذا الشهر.</p>
        ) : (
          <details className="mt-3 border-t border-border/60 pt-3">
            <summary className="cursor-pointer text-xs font-semibold text-muted-foreground">عرض القائمة ({monthExpenses.rows.length})</summary>
            <ul className="mt-3 space-y-2">
              {monthExpenses.rows.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-2 rounded-xl bg-muted/40 px-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold">{r.name}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">{r.date || "بدون تاريخ"} · {r.kind}</p>
                  </div>
                  <p className={`shrink-0 text-xs font-bold ${monthExpenses.over ? "text-destructive" : ""}`}>{formatSAR(r.amount)}</p>
                </li>
              ))}
            </ul>
          </details>
        )}
      </Card>

      <SectionTitle>مصروف الأسبوع</SectionTitle>
      <Card className={weekly.over ? "border-destructive/30 bg-destructive/5" : ""}>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] text-muted-foreground">حدك الأسبوعي</p>
            <p className="text-xl font-black">{formatSAR(weekly.allowance)}</p>
          </div>
          <div className="text-left">
            <p className="text-[11px] text-muted-foreground">مصروف الأسبوع</p>
            <p className={`text-base font-bold ${weekly.over ? "text-destructive" : "text-success"}`}>{formatSAR(weekly.spent)}</p>
          </div>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
          <div className={`h-full rounded-full ${weekly.over ? "bg-destructive" : "bg-success"}`} style={{ width: `${weekly.pct}%` }} />
        </div>
        <p className={`mt-2 text-[11px] ${weekly.over ? "text-destructive" : "text-muted-foreground"}`}>
          {weekly.over ? `تجاوزتِ الحد بـ ${formatSAR(weekly.spent - weekly.allowance)}` : `باقي لك ${formatSAR(weekly.allowance - weekly.spent)} هذا الأسبوع`}
        </p>
      </Card>

      <SectionTitle>التقدم</SectionTitle>
      <Card className="grid grid-cols-5 gap-1 px-2">
        {progress.map((p) => <MiniRing key={p.label} label={p.label} pct={p.pct} color={p.color} />)}
      </Card>

      <details className="mt-5 rounded-[22px] border border-border/70 bg-card px-4 py-3">
        <summary className="cursor-pointer text-xs font-bold text-muted-foreground">تفاصيل إضافية</summary>
        <div className="pb-1">
          <SectionTitle>توزيع المصاريف</SectionTitle>
          <Card className="shadow-none">
            {pieData.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted-foreground">لا توجد بيانات لعرضها بعد.</p>
            ) : (
              <div className="flex items-center gap-3">
                <div className="h-32 w-32 shrink-0">
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie data={pieData} dataKey="value" innerRadius={32} outerRadius={52} paddingAngle={3}>
                        {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                      </Pie>
                      <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} formatter={(v: number) => formatSAR(v)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="flex-1 space-y-2 text-xs">
                  {pieData.map((d) => (
                    <li key={d.name} className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: d.color }} />
                        <span className="truncate text-muted-foreground">{d.name}</span>
                      </div>
                      <span className="shrink-0 font-semibold">{formatSAR(d.value)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>

          <SectionTitle>المستشار الذكي</SectionTitle>
          <div className="space-y-2">
            {tips.map((t, i) => (
              <Card key={i} className="flex items-start gap-3 p-3 shadow-none">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-muted">
                  <t.icon className={`h-4 w-4 ${t.tone}`} />
                </span>
                <p className="pt-1 text-xs leading-relaxed">{t.text}</p>
              </Card>
            ))}
          </div>

          <SectionTitle>بطاقة اليوم</SectionTitle>
          <div className="flex items-start gap-3 rounded-2xl bg-primary/5 p-4">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-card text-lg">{dailyCard.emoji}</span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-primary">{dailyCard.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{dailyCard.text}</p>
            </div>
          </div>
        </div>
      </details>
    </AppShell>
  );
}

function StatCard({
  label, value, icon: Icon, to, tone,
}: { label: string; value: string; icon: typeof Wallet; to: string; tone: string }) {
  return (
    <Link to={to} className="glass rounded-[22px] p-4 transition hover:border-primary/30">
      <div className={`grid h-9 w-9 place-items-center rounded-xl ${tone}`}>
        <Icon className="h-4 w-4" strokeWidth={1.8} />
      </div>
      <p className="mt-3 text-[11px] text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-base font-bold">{value}</p>
    </Link>
  );
}

function MiniRing({ label, pct, color }: { label: string; pct: number; color: string }) {
  const r = 20;
  const c = 2 * Math.PI * r;
  const dash = (Math.min(100, Math.max(0, pct)) / 100) * c;
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative h-14 w-14">
        <svg viewBox="0 0 48 48" className="h-full w-full -rotate-90">
          <circle cx="24" cy="24" r={r} fill="none" stroke="var(--muted)" strokeWidth="5" />
          <circle
            cx="24" cy="24" r={r} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round"
            strokeDasharray={`${dash} ${c}`} className="transition-all"
          />
        </svg>
        <span className="absolute inset-0 grid place-items-center text-[11px] font-bold">{pct}%</span>
      </div>
      <p className="text-center text-[9px] leading-tight text-muted-foreground">{label}</p>
    </div>
  );
}
