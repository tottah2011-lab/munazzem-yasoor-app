import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { SavingsJourney } from "@/components/SavingsJourney";
export const Route = createFileRoute("/savings")({
  head: () => ({ meta: [
    { title: "هدف ادخاري: خمسة آلاف — منظم مصاريفي" },
    { name: "description", content: "خطة ادخار ٥٬٠٠٠ ريال من يناير إلى يونيو ٢٠٢٧، مع تسجيل المبالغ والتقدم الشهري." },
    { property: "og:title", content: "خمسة آلاف في ستة أشهر" },
    { property: "og:description", content: "خطوات شهرية واضحة نحو هدف ادخارك." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }), component: Savings,
});
function Savings() { return <AppShell title="هدف ادخاري" subtitle="٥٬٠٠٠ ريال · ستة أشهر" showMonth={false}><SavingsJourney /></AppShell>; }
