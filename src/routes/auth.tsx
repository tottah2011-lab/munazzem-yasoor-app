import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Button } from "@/components/ui/button";
import { AppShell, Card } from "@/components/AppShell";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { oauthReturnPath } from "@/lib/oauth-return-path";
export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { next?: string } => typeof s['next'] === 'string' ? { next: oauthReturnPath(s['next']) } : {},
  head: () => ({ meta: [ { title: "تسجيل الدخول — منظم مالي راقٍ" }, { name: "description", content: "دخول آمن لحسابك الخاص وملفك الشخصي." }, { property: "og:title", content: "حسابك الخاص" }, { property: "og:description", content: "تسجيل دخول لإدارة ملفك ونسخة بياناتك الخاصة." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" } ] }),
  component: Auth,
});
function Auth() {
  const { next } = Route.useSearch(); const router = useRouter();
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const target = next ?? "/account";
  useEffect(() => { let live = true; supabase.auth.getSession().then(({ data }) => { if (live && data.session) router.navigate({ href: target, replace: true }); }); return () => { live = false; }; }, [router, target]);
  async function login(provider: "google" | "lovable") {
    if (busy) return; setBusy(true); setError("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: new URL("/auth?next=" + encodeURIComponent(target), window.location.origin).href });
      if (result.error) throw result.error;
      if (result.redirected) return;
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) throw new Error("لم يكتمل الدخول.");
      await router.navigate({ href: target, replace: true });
    } catch { setError("تعذر تسجيل الدخول. حاولي مرة أخرى."); setBusy(false); }
  }
  return <AppShell title="حسابك الخاص" subtitle="ملفك وبياناتك لكِ وحدك" showMonth={false}><Card className="space-y-4 p-6"><h2 className="text-xl font-bold">أهلًا بكِ</h2><p className="text-xs leading-7 text-muted-foreground">اختاري طريقة الدخول. يُنشأ حسابك عند أول دخول، ولا تُنقل بيانات جهازك تلقائيًا.</p>
    <Button type="button" disabled={busy} onClick={() => login("google")} variant="outline" className="h-11 w-full gap-[10px] border-[#747775] bg-white px-3 text-sm font-medium text-[#1F1F1F] hover:bg-[#F2F2F2] dark:border-[#8E918F] dark:bg-[#131314] dark:text-[#E3E3E3]">
      <svg aria-hidden="true" className="h-[18px] w-[18px]" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>المتابعة باستخدام Google
    </Button>
    <Button type="button" variant="outline" disabled={busy} onClick={() => login("lovable")} className="h-11 w-full"><LovableMark className="h-[18px] w-[18px]" />المتابعة باستخدام Lovable</Button>
    {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    <Link to="/" className="block text-center text-xs text-muted-foreground">الاستمرار ببيانات الجهاز دون دخول</Link>
  </Card></AppShell>;
}
