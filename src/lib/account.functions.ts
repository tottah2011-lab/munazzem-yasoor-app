import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";

export const getAccount = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [profile, snapshot] = await Promise.all([
    context.supabase.from("profiles").select("display_name,avatar_data,preferences").eq("id", context.userId).single(),
    context.supabase.from("account_data").select("revision,updated_at").eq("user_id", context.userId).maybeSingle(),
  ]);
  if (profile.error || snapshot.error) throw new Error("تعذر قراءة الحساب. حاولي مجددًا.");
  return { profile: profile.data, snapshot: snapshot.data, email: typeof context.claims['email'] === 'string' ? context.claims['email'] : "" };
});
export const saveProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({
  displayName: z.string().trim().max(80),
  avatar: z.string().max(300000).nullable().refine(v => v === null || /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v)),
  theme: z.enum(["light", "dark"]),
})).handler(async ({ context, data }) => {
  const { error } = await context.supabase.from("profiles").update({ display_name: data.displayName, avatar_data: data.avatar, preferences: { theme: data.theme } }).eq("id", context.userId);
  if (error) throw new Error("تعذر حفظ الملف الشخصي.");
  return { saved: true };
});
export const saveAccountData = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({
  serialized: z.string().max(2000000), revision: z.number().int().positive().nullable(),
})).handler(async ({ context, data }) => {
  let parsed: Json;
  try { parsed = JSON.parse(data.serialized); } catch { throw new Error("نسخة البيانات غير صالحة."); }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) || !("months" in parsed) || !("wellness" in parsed)) throw new Error("نسخة بيانات المنظم غير مكتملة.");
  const query = data.revision === null
    ? context.supabase.from("account_data").insert({ user_id: context.userId, data: parsed })
    : context.supabase.from("account_data").update({ data: parsed }).eq("user_id", context.userId).eq("revision", data.revision);
  const { data: row, error } = await query.select("revision,updated_at").maybeSingle();
  if (error || !row) throw new Error("لم تُحفظ النسخة؛ قد تكون تغيّرت من جهاز آخر. حدّثي صفحة الحساب ثم حاولي مجددًا.");
  return row;
});
