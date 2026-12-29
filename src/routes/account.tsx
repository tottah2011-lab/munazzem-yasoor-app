import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { UserRound } from "lucide-react";
import { AppShell, Card, SectionTitle } from "@/components/AppShell";
import { supabase } from "@/integrations/supabase/client";
import { getAccount, saveProfile, saveAccountData } from "@/lib/account.functions";
import { useStore } from "@/lib/store";
export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "ملفي الشخصي — منظم مالي راقٍ" }, { name: "description", content: "ملف شخصي خاص ونسخة بيانات محفوظة لحسابك فقط." }, { property: "og:title", content: "ملفي الشخصي" }, { property: "og:description", content: "إدارة الاسم والصورة والتفضيلات ونسخة البيانات." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }), component: Account,
});
function Account() {
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  useEffect(() => { let live = true; supabase.auth.getUser().then(({ data }) => { if(live) setUserId(data.user?.id ?? null); }); return () => { live = false; }; }, []);
  return <AppShell title="ملفي الشخصي" showMonth={false}>{userId === undefined ? <p role="status">جارٍ التحقق من الحساب…</p> : userId ? <AccountForm key={userId} userId={userId} /> : <Card><p className="text-sm">سجلي الدخول لفتح ملفك الخاص.</p><Link to="/auth" search={{ next: "/account" }} className="mt-4 block rounded-xl bg-primary p-3 text-center text-sm text-primary-foreground">تسجيل الدخول</Link></Card>}</AppShell>;
}
function AccountForm({ userId }: { userId: string }) {
  const fetchAccount = useServerFn(getAccount); const updateProfile = useServerFn(saveProfile); const saveData = useServerFn(saveAccountData);
  const qc = useQueryClient(); const navigate = useNavigate(); const { serializeState } = useStore();
  const query = useQuery({ queryKey: ["account", userId], queryFn: () => fetchAccount(), retry: false });
  const [name, setName] = useState(""); const [avatar, setAvatar] = useState<string | null>(null); const [theme, setTheme] = useState<"light" | "dark">("light"); const [message, setMessage] = useState(""); const [fileError, setFileError] = useState("");
  useEffect(() => { if (query.data) { setName(query.data.profile.display_name); setAvatar(query.data.profile.avatar_data); const pref = query.data.profile.preferences; setTheme(pref && typeof pref === 'object' && !Array.isArray(pref) && pref['theme'] === 'dark' ? 'dark' : 'light'); } }, [query.data]);
  const profile = useMutation({ mutationFn: updateProfile, onSuccess: async () => { setMessage("حُفظ ملفك الشخصي."); await qc.invalidateQueries({ queryKey: ["account", userId] }); } });
  const snapshot = useMutation({ mutationFn: saveData, onSuccess: async () => { setMessage("حُفظت نسخة بيانات جهازك في حسابك الخاص."); await qc.invalidateQueries({ queryKey: ["account", userId] }); } });
  async function signOut() { await qc.cancelQueries(); qc.clear(); await supabase.auth.signOut(); await navigate({ to: "/auth", replace: true }); }
  async function pickPhoto(file: File) {
    setFileError(""); if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 200000) { setFileError("اختاري صورة PNG أو JPG أو WebP أقل من ٢٠٠ كيلوبايت."); return; }
    const reader = new FileReader(); reader.onload = () => { if(typeof reader.result === 'string') setAvatar(reader.result); }; reader.onerror = () => setFileError("تعذر قراءة الصورة."); reader.readAsDataURL(file);
  }
  if(query.isPending) return <p role="status">جارٍ تحميل ملفك…</p>;
  if(query.error) return <Card><p role="alert">تعذر تحميل الحساب.</p><button onClick={() => query.refetch()}>إعادة المحاولة</button><button onClick={signOut} className="mr-4">تسجيل الخروج</button></Card>;
  return <>
    <Card><div className="flex items-center gap-3">{avatar ? <img src={avatar} alt="صورتك الشخصية" className="h-16 w-16 rounded-2xl object-cover" width={64} height={64} /> : <span className="grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 text-primary"><UserRound className="h-7 w-7" /></span>}<div className="min-w-0"><p className="text-sm font-bold">{name || "حسابك الخاص"}</p><p className="truncate text-xs text-muted-foreground">{query.data?.email}</p></div></div>
      <form className="mt-4 space-y-3" onSubmit={e => { e.preventDefault(); profile.mutate({ displayName: name, avatar, theme }); }}>
        <label className="block text-xs">الاسم<input aria-label="الاسم" value={name} maxLength={80} onChange={e => setName(e.target.value)} className="mt-2 w-full rounded-xl border border-border bg-card p-3 text-sm" /></label>
        <label className="block text-xs">الصورة الشخصية<input aria-label="الصورة الشخصية" type="file" accept="image/png,image/jpeg,image/webp" onChange={e => { const f = e.target.files?.[0]; if(f) pickPhoto(f); }} className="mt-2 block w-full text-xs" /></label>
        {avatar && <button type="button" onClick={() => setAvatar(null)} className="text-xs text-muted-foreground">إزالة الصورة من الملف</button>}
        <label className="block text-xs">تفضيل المظهر<select aria-label="تفضيل المظهر" value={theme} onChange={e => setTheme(e.target.value === 'dark' ? 'dark' : 'light')} className="mt-2 w-full rounded-xl border border-border bg-card p-3"><option value="light">فاتح</option><option value="dark">داكن</option></select></label>
        <button disabled={profile.isPending} className="w-full rounded-xl bg-primary py-3 text-xs font-bold text-primary-foreground">حفظ الملف الشخصي</button>
      </form>{fileError && <p role="alert" className="mt-2 text-xs text-destructive">{fileError}</p>}
    </Card>
    <SectionTitle>بياناتي في Lovable Cloud</SectionTitle><Card className="space-y-3"><p className="text-xs leading-7">الحفظ يرسل نسخة من المصاريف والعناية والادخار والدروس الموجودة الآن على هذا الجهاز إلى حسابك فقط. بيانات الجهاز تبقى كما هي.</p><p className="text-xs text-muted-foreground">{query.data?.snapshot ? `آخر حفظ: ${new Date(query.data.snapshot.updated_at).toLocaleString('ar-SA')}` : "لم تُحفظ نسخة بعد."}</p><p className="text-xs leading-6 text-muted-foreground">المساعد يقرأ آخر نسخة محفوظة، وليس التغييرات الجديدة تلقائيًا. احفظي نسخة محدثة قبل استخدامه.</p><button disabled={snapshot.isPending || !query.data} onClick={() => snapshot.mutate({ serialized: serializeState(), revision: query.data?.snapshot?.revision ?? null })} className="w-full rounded-xl bg-primary py-3 text-xs font-bold text-primary-foreground">{query.data?.snapshot ? "تحديث نسخة بياناتي الخاصة" : "نقل نسخة بياناتي إلى حسابي"}</button></Card>
    {(profile.error || snapshot.error) && <p role="alert" className="mt-3 text-xs text-destructive">{(profile.error ?? snapshot.error)?.message}</p>}{message && <p role="status" className="mt-3 text-xs text-success">{message}</p>}
    <button onClick={signOut} className="mt-5 w-full rounded-xl border border-border py-3 text-xs">تسجيل الخروج</button>
  </>;
}
