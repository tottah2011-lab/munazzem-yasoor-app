import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BookOpen, Check, Palette } from "lucide-react";
import { AppShell, Card } from "@/components/AppShell";
import { useStore } from "@/lib/store";
import { completedLessonIds, designLessons, LESSON_PREFIX } from "@/lib/design-lessons";

export const Route = createFileRoute("/learning")({
  head: () => ({ meta: [
    { title: "تعلّم الجرافيك والتصميم — منظم مصاريفي" },
    { name: "description", content: "مسار مبسط من أربعة أسابيع لتعلّم أساسيات الجرافيك وCanva مع دروس وتطبيقات وتقدم محفوظ." },
    { property: "og:title", content: "تعلّم الجرافيك والتصميم" },
    { property: "og:description", content: "درس قصير، تطبيق عملي، ثم خطوة جديدة." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }), component: Learning,
});
function Learning() {
  const { wellness, addWellnessItem, removeWellnessItem } = useStore();
  const items = wellness.achievements ?? [];
  const completed = completedLessonIds(items);
  const next = designLessons.find(lesson => !completed.has(lesson.id));
  const [opened, setOpened] = useState<string | null>(null);
  const active = opened ?? next?.id ?? "portfolio";
  const toggle = (id: string) => {
    if (completed.has(id)) {
      items.filter(item => item.label === LESSON_PREFIX + id).forEach(item => removeWellnessItem("achievements", item.id));
    } else {
      addWellnessItem("achievements", LESSON_PREFIX + id);
      setOpened(designLessons.find(lesson => lesson.id !== id && !completed.has(lesson.id))?.id ?? id);
    }
  };
  return <AppShell title="تعلّم التصميم" subtitle="من أول فكرة إلى ملف أعمالك" showMonth={false}>
    <Card className="bg-primary/5">
      <div className="flex items-center gap-3"><span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-secondary text-secondary-foreground"><Palette className="h-7 w-7" /></span><div><h2 className="font-bold">بدايتك مع Canva</h2><p className="mt-1 text-xs text-muted-foreground">٤ أسابيع · ٣ دروس بالأسبوع · تعلمي على راحتك</p></div></div>
      <div className="mt-4 flex justify-between text-xs"><span>{completed.size} من {designLessons.length} درس</span><strong className="text-primary">{Math.round(completed.size / designLessons.length * 100)}%</strong></div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary" style={{ width: `${completed.size / designLessons.length * 100}%` }} /></div>
      <p className="mt-3 text-xs leading-6 text-muted-foreground">جدول مقترح: السبت درس، الاثنين تطبيق، الخميس مراجعة. لا تحتاجين اشتراكًا مدفوعًا للبدء.</p>
    </Card>
    <div className="mt-4 rounded-2xl bg-success/10 p-4 text-xs leading-6"><strong>{next ? `خطوتك التالية: ${next.title}` : "أكملتِ المسار!"}</strong><p>{next ? "اقرئي الدرس، نفذي التطبيق، ثم ضعي علامة الإنجاز. لا يوجد انتقال إجباري أو عدّاد وقت." : "راجعي أفضل أعمالك وابدئي مشروعًا جديدًا لتثبيت المهارة."}</p></div>
    {[1, 2, 3, 4].map(week => <section key={week} className="mt-5">
      <h2 className="mb-2 text-sm font-bold">الأسبوع {week} · {(["الأساسيات", "الأدوات والتطبيق", "الاتساق والهوية", "مشروع وملف أعمال"])[week - 1]}</h2>
      <div className="space-y-2">{designLessons.filter(lesson => lesson.week === week).map(lesson => <Card key={lesson.id} className="p-3">
        <button aria-expanded={active === lesson.id} onClick={() => setOpened(active === lesson.id ? "" : lesson.id)} className="flex w-full items-center gap-3 text-right">
          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${completed.has(lesson.id) ? "bg-success/10 text-success" : "bg-primary/10 text-primary"}`}>{completed.has(lesson.id) ? <Check className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}</span>
          <span className="flex-1 text-xs font-bold">{lesson.title}</span><span className="text-[10px] text-muted-foreground">{lesson.minutes} دقيقة</span>
        </button>
        {active === lesson.id && <div className="mt-3 space-y-3 border-t border-border pt-3 text-xs leading-7">
          <p>{lesson.body}</p><div className="rounded-xl bg-muted/50 p-3"><strong>تطبيقك العملي</strong><p>{lesson.practice}</p></div>
          <button onClick={() => toggle(lesson.id)} className="w-full rounded-xl bg-primary py-2 font-bold text-primary-foreground">{completed.has(lesson.id) ? "إلغاء إنجاز الدرس" : "أنهيت الدرس والتطبيق"}</button>
        </div>}
      </Card>)}</div>
    </section>)}
    <p className="mt-5 text-xs leading-6 text-muted-foreground">هذه دروس نصية تمهيدية داخل التطبيق، وليست دورة فيديو أو شهادة. أعمالك تُنفّذ في Canva ولا تُرسل تلقائيًا من هنا.</p>
  </AppShell>;
}
