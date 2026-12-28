import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, Droplets, Heart, Minus, Moon, Pencil, Plus, Smile, Sparkles, Trash2, X } from "lucide-react";
import { AppShell, Card, SectionTitle } from "@/components/AppShell";
import { useStore, freqTarget, type WellnessListKey, type WellnessItem, type WellnessFreq } from "@/lib/store";
import { CARE_KEYS, LIFE_KEYS, doneOn, lifeScore, periodProgress, shiftDay, startOfWeek } from "@/lib/life-progress";

export const Route = createFileRoute("/wellness")({
  head: () => ({ meta: [
    { title: "عنايتي وعباداتي — منظم مصاريفي" },
    { name: "description", content: "روتين بسيط للشعر والبشرة والترطيب والاستحمام والماسكات، مع متابعة العبادات والتقدم." },
    { property: "og:title", content: "عنايتي وعباداتي" },
    { property: "og:description", content: "خطوات صغيرة للعناية والالتزام، دون دايت أو قياسات." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Wellness,
});
const todayStr = () => new Date().toISOString().slice(0, 10);
const shiftDate = shiftDay;
const inWeekOf = (date: string, ref: string) => date >= startOfWeek(ref) && date <= shiftDay(startOfWeek(ref), 6);
const shortDay = (d: string) => new Date(d + "T12:00:00Z").toLocaleDateString("ar-EG", { weekday: "short", day: "numeric", month: "numeric", timeZone: "UTC" });
const isDoneOn = doneOn;

function Wellness() {
  const { wellness, toggleWellnessItem, addWellnessItem, renameWellnessItem, removeWellnessItem, setWellnessItemFreq, logWellnessSession, undoWellnessSession } = useStore();
  const today = todayStr();
  const [date, setDate] = useState(today);
  const score = lifeScore(wellness, LIFE_KEYS, date);
  const listProps = { date, onToggle: toggleWellnessItem, onAdd: addWellnessItem, onRename: renameWellnessItem, onRemove: removeWellnessItem };
  const groups = [
    { title: "عنايتي", keys: CARE_KEYS, icon: Heart, tone: "bg-primary/10 text-primary" },
    { title: "عباداتي", keys: ["worship"] as WellnessListKey[], icon: Moon, tone: "bg-secondary text-secondary-foreground" },
  ];
  return (
    <AppShell title="عنايتي وعباداتي" subtitle="للشعر والبشرة وراحة الروح" showMonth={false}>
      <Card className="flex items-center justify-between gap-2 p-3">
        <button onClick={() => setDate(shiftDate(date, -1))} className="grid h-9 w-9 place-items-center rounded-full bg-muted" aria-label="اليوم السابق"><ChevronRight className="h-4 w-4" /></button>
        <label className="text-center text-xs font-bold">{date === today ? "اليوم" : shortDay(date)}<input aria-label="تاريخ العناية" type="date" max={today} value={date} onChange={e => e.target.value && e.target.value <= today && setDate(e.target.value)} className="mt-1 block rounded-xl border border-border bg-card px-2 py-1 text-xs" /></label>
        <button onClick={() => setDate(shiftDate(date, 1))} disabled={date >= today} className="grid h-9 w-9 place-items-center rounded-full bg-muted disabled:opacity-30" aria-label="اليوم التالي"><ChevronLeft className="h-4 w-4" /></button>
      </Card>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {groups.map(g => {
          const items = g.keys.flatMap(k => wellness[k] ?? []);
          const day = lifeScore(wellness, g.keys, date);
          const week = periodProgress(items, startOfWeek(date), date);
          const month = periodProgress(items, date.slice(0, 8) + "01", date);
          return <Card key={g.title} className="relative p-4">
            <span className="absolute left-3 top-3 text-xs font-bold text-primary">{day.pct}%</span>
            <span className={`grid h-11 w-11 place-items-center rounded-2xl ${g.tone}`}><g.icon className="h-5 w-5" /></span>
            <h2 className="mt-3 text-sm font-bold">{g.title}</h2>
            <p className="mt-1 text-[11px] text-muted-foreground">{day.done} من {day.total} مكتمل</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary" style={{ width: `${day.pct}%` }} /></div>
            <p className="mt-3 text-[10px] text-muted-foreground">الأسبوع {week.pct}% · الشهر {month.pct}%</p>
          </Card>;
        })}
      </div>
      <p className="mt-3 text-center text-xs text-muted-foreground">{score.done === score.total && score.total > 0 ? "أكملتِ روتينك، أحسنتِ!" : "خطوة صغيرة كل يوم أفضل من الضغط على نفسك."}</p>
      <SectionTitle>روتيني اليومي</SectionTitle>
      <ChecklistSection compact title="البشرة والترطيب" icon={Smile} listKey="skinCare" items={wellness.skinCare ?? []} {...listProps} />
      <ChecklistSection compact title="الشعر" icon={Sparkles} listKey="hairCare" items={wellness.hairCare ?? []} {...listProps} />
      <ChecklistSection compact title="الاستحمام وترطيب الجسم" icon={Droplets} listKey="habits" items={wellness.habits ?? []} {...listProps} />
      <details className="mt-4 rounded-[22px] border border-border bg-card p-4">
        <summary className="cursor-pointer text-sm font-bold">الماسكات والعناية الأسبوعية</summary>
        <p className="mt-2 text-xs leading-6 text-muted-foreground">حددي التكرار المناسب لكِ من التحرير، وسجلي كل جلسة بتاريخها.</p>
        <ChecklistSection compact title="ماسكات البشرة" icon={Smile} listKey="skinWeekly" items={wellness.skinWeekly ?? []} weekly onSetFreq={setWellnessItemFreq} onLog={logWellnessSession} onUndo={undoWellnessSession} {...listProps} />
        <ChecklistSection compact title="ماسكات وغسل الشعر" icon={Sparkles} listKey="hairWeekly" items={wellness.hairWeekly ?? []} weekly onSetFreq={setWellnessItemFreq} onLog={logWellnessSession} onUndo={undoWellnessSession} {...listProps} />
      </details>
      <SectionTitle>عباداتي · ثبات بهدوء</SectionTitle>
      <p className="text-xs leading-6 text-muted-foreground">اربطي الأذكار بوقت الصلاة، واختاري وردًا يسيرًا تستطيعين الاستمرار عليه. العلامة لتسجيل إنجازك فقط.</p>
      <ChecklistSection compact title="ورد اليوم" icon={Moon} listKey="worship" items={wellness.worship ?? []} {...listProps} />
      <details className="mt-4 rounded-2xl bg-muted/40 p-4"><summary className="cursor-pointer text-xs font-bold">تقدمي خلال آخر ٧ أيام</summary><div className="mt-3 space-y-2">{Array.from({ length: 7 }, (_, i) => shiftDay(today, i - 6)).map(d => <div key={d} className="flex justify-between text-xs"><span>{shortDay(d)}</span><span className="font-bold text-primary">{lifeScore(wellness, LIFE_KEYS, d).pct}%</span></div>)}</div></details>
    </AppShell>
  );
}

const freqLabels: Record<WellnessFreq, string> = {
  daily: "يومي",
  weekly: "مرة بالأسبوع",
  twice: "مرتين بالأسبوع",
};
const freqOrder: WellnessFreq[] = ["daily", "weekly", "twice"];

function ChecklistSection({
  title, icon: Icon, listKey, items, date, onToggle, onAdd, onRename, onRemove, weekly, onSetFreq, onLog, onUndo, showDates, compact,
}: {
  title: string;
  icon: typeof Smile;
  listKey: WellnessListKey;
  items: WellnessItem[];
  date: string;
  onToggle: (list: WellnessListKey, id: string, date?: string) => void;
  onAdd: (list: WellnessListKey, label: string, freq?: WellnessFreq) => void;
  onRename: (list: WellnessListKey, id: string, label: string) => void;
  onRemove: (list: WellnessListKey, id: string) => void;
  weekly?: boolean;
  onSetFreq?: (list: WellnessListKey, id: string, freq: WellnessFreq) => void;
  onLog?: (list: WellnessListKey, id: string, date?: string) => void;
  onUndo?: (list: WellnessListKey, id: string, date?: string) => void;
  showDates?: boolean;
  compact?: boolean;
}) {
  const done = items.filter((i) => isDoneOn(i, date)).length;
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [newFreq, setNewFreq] = useState<WellnessFreq>(weekly ? "twice" : "daily");

  const startEdit = (item: WellnessItem) => {
    setEditingId(item.id);
    setEditValue(item.label);
  };

  const commitEdit = () => {
    if (editingId && editValue.trim()) onRename(listKey, editingId, editValue.trim());
    setEditingId(null);
    setEditValue("");
  };

  return (
    <>
      <SectionTitle
        action={
          <button
            onClick={() => { setEditMode((v) => !v); setEditingId(null); }}
            className={`grid h-8 w-8 place-items-center rounded-xl text-xs font-medium transition ${
              editMode ? "gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}
            aria-label={`تحرير ${title}`}
          >
            {editMode ? <Check className="h-4 w-4" /> : <Pencil className="h-3.5 w-3.5" />}
          </button>
        }
      >
        <span className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-primary" />
          {title}
          <span className="text-xs font-normal text-muted-foreground">({done}/{items.length})</span>
        </span>
      </SectionTitle>
      <Card className={compact ? "space-y-1 p-2" : "space-y-2 p-3"}>
        {items.length === 0 && (
          <p className="py-4 text-center text-xs text-muted-foreground">ما فيه عناصر — أضيفي أول واحد ✨</p>
        )}
        {items.map((i) => {
          const isEditing = editingId === i.id;
          const freq: WellnessFreq = i.freq ?? (weekly ? "twice" : "daily");
          const target = freqTarget(freq);
          const weekCount = (i.doneDates ?? []).filter((d) => inWeekOf(d, date)).length;
          const doneNow = isDoneOn(i, date);
          const isWeeklyItem = !!weekly && freq !== "daily";
          return (
            <div key={i.id} className={`flex items-center gap-2 rounded-2xl transition hover:bg-muted/50 ${compact ? "p-1.5" : "p-2"}`}>
              <button
                onClick={() => !editMode && onToggle(listKey, i.id, date)}
                disabled={editMode}
                aria-label={`${doneNow ? "إلغاء إنجاز" : "إنجاز"} ${i.label}`}
                aria-pressed={doneNow}
                className={`grid shrink-0 place-items-center rounded-full border-2 transition ${compact ? "h-5 w-5 text-[10px]" : "h-6 w-6"} ${
                  doneNow ? "border-success bg-success text-success-foreground" : "border-border"
                }`}
              >
                {doneNow && "✓"}
              </button>
              {isEditing ? (
                <input
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && commitEdit()}
                  autoFocus
                  className="flex-1 rounded-xl border border-primary bg-input/50 px-2 py-1 text-sm outline-none"
                />
              ) : (
                <div className="min-w-0 flex-1">
                  <span className={`block truncate ${compact ? "text-xs" : "text-sm"} ${doneNow ? "text-muted-foreground line-through" : ""}`}>
                    {i.label}
                  </span>
                  {weekly && (
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                        {freqLabels[freq]}
                      </span>
                      {isWeeklyItem && (
                        <div className="flex gap-1">
                          {Array.from({ length: target }).map((_, k) => (
                            <span key={k} className={`h-1.5 w-5 rounded-full ${k < weekCount ? "bg-success" : "bg-muted"}`} />
                          ))}
                        </div>
                      )}
                      <span className="text-[10px] text-muted-foreground">
                        {isWeeklyItem ? `${weekCount}/${target} هالأسبوع` : `${weekCount} جلسة هالأسبوع`}
                      </span>
                    </div>
                  )}
                  {showDates && (i.doneDates ?? []).length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {[...(i.doneDates ?? [])].sort().reverse().slice(0, 6).map((d, k) => (
                        <span key={d + k} className="rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-medium text-success">
                          {shortDay(d)}
                        </span>
                      ))}
                      {(i.doneDates ?? []).length > 6 && (
                        <span className="text-[10px] text-muted-foreground">+{(i.doneDates ?? []).length - 6}</span>
                      )}
                    </div>
                  )}
                </div>
              )}
              {weekly && onLog && !editMode && !isEditing && (
                <div className="flex shrink-0 items-center gap-1">
                  {weekCount > 0 && onUndo && (
                    <button
                      onClick={() => onUndo(listKey, i.id, date)}
                      className="grid h-7 w-7 place-items-center rounded-full bg-muted text-muted-foreground"
                      aria-label={`تراجع عن جلسة ${i.label}`}
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    aria-label={`تسجيل جلسة ${i.label}`}
                    onClick={() => onLog(listKey, i.id, date)}
                    className="flex h-7 items-center gap-1 rounded-full gradient-primary px-2.5 text-[10px] font-bold text-primary-foreground"
                  >
                    <Plus className="h-3 w-3" /> جلسة
                  </button>
                </div>
              )}
              {weekly && editMode && !isEditing && onSetFreq && (
                <button
                  onClick={() => onSetFreq(listKey, i.id, freqOrder[(freqOrder.indexOf(freq) + 1) % freqOrder.length])}
                  className="shrink-0 rounded-full bg-muted px-2 py-1 text-[10px] font-semibold"
                >
                  {freqLabels[freq]}
                </button>
              )}
              {editMode && !isEditing && (
                <>
                  <button onClick={() => startEdit(i)} className="text-muted-foreground hover:text-primary" aria-label="تعديل">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => onRemove(listKey, i.id)} className="text-muted-foreground hover:text-destructive" aria-label="حذف">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
              {isEditing && (
                <>
                  <button onClick={commitEdit} className="text-success" aria-label="حفظ">
                    <Check className="h-4 w-4" />
                  </button>
                  <button onClick={() => setEditingId(null)} className="text-muted-foreground" aria-label="إلغاء">
                    <X className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>
          );
        })}
        {editMode && (
          <div className="space-y-2 pt-1">
            {weekly && (
              <div className="flex gap-1.5">
                {freqOrder.map((f) => (
                  <button
                    key={f}
                    onClick={() => setNewFreq(f)}
                    className={`flex-1 rounded-full px-2 py-1.5 text-[10px] font-semibold transition ${
                      newFreq === f ? "gradient-primary text-primary-foreground" : "bg-muted/60 text-muted-foreground"
                    }`}
                  >
                    {freqLabels[f]}
                  </button>
                ))}
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && newLabel.trim()) {
                    onAdd(listKey, newLabel.trim(), newFreq);
                    setNewLabel("");
                  }
                }}
                placeholder="اسم الخانة الجديدة..."
                className="flex-1 rounded-full border border-border bg-input/50 px-3 py-2 text-sm outline-none focus:border-primary"
              />
              <button
                onClick={() => {
                  if (newLabel.trim()) {
                    onAdd(listKey, newLabel.trim(), newFreq);
                    setNewLabel("");
                  }
                }}
                className="grid h-9 w-9 place-items-center rounded-full gradient-primary text-primary-foreground"
                aria-label="إضافة"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </Card>
    </>
  );
}
