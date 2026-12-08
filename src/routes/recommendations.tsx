import { createFileRoute } from "@tanstack/react-router";
import { Lightbulb, Sparkles, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, ErrorBox, Loading, PageHeader, Panel, SourceBadge } from "@/components/app/ui-bits";
import { simulateMetrics, useAppData } from "@/lib/store";
import { useAI } from "@/lib/use-ai";
import { pageHead } from "@/lib/meta";

export const Route = createFileRoute("/recommendations")({
  head: pageHead("AI Recommendations", "AI suggestions to improve engagement, targeting, content and budget."),
  component: RecsPage,
});

type R = { items: { area: string; title: string; explanation: string }[] };

function RecsPage() {
  const data = useAppData();
  const ai = useAI<R>("recommendations", data?.demoMode ?? false);
  function run() {
    ai.run({
      business: data?.profile ?? null,
      products: data?.products.map((p) => ({ name: p.name, price: p.price })) ?? [],
      campaigns: data?.campaigns.map((c) => ({ name: c.plan.name, platform: c.platform, budget: c.budget, objective: c.objective, status: c.status, simulatedMetrics: simulateMetrics(c) })) ?? [],
      note: "Campaign metrics are simulated estimates, not real data.",
    });
  }
  return (
    <div className="space-y-6">
      <PageHeader title="AI Recommendations" description="Your AI marketing advisor reviews your campaigns and explains how to improve." icon={<Lightbulb className="size-5" />}
        actions={<Button onClick={run} disabled={ai.loading}>{ai.result ? <RefreshCw className="size-4" /> : <Sparkles className="size-4" />} {ai.result ? "Regenerate" : "Analyse my marketing"}</Button>} />
      <Panel className="text-sm text-muted-foreground">Based on {data?.campaigns.length ?? 0} campaigns and {data?.products.length ?? 0} products. Campaign figures used are simulated estimates.</Panel>
      {ai.loading && <Loading text="Reviewing your campaigns…" />}
      {ai.error && <ErrorBox message={ai.error} />}
      {!ai.loading && !ai.result && !ai.error && <Empty title="Ready when you are" text="Press “Analyse my marketing” to get simple, practical recommendations." />}
      {ai.result && !ai.loading && (<>
        <SourceBadge source={ai.source} />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {ai.result.items.map((it) => (
            <Panel key={it.title} className="animate-fade-up">
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">{it.area}</span>
              <h3 className="mt-3 font-semibold">{it.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{it.explanation}</p>
            </Panel>
          ))}
        </div>
      </>)}
    </div>
  );
}
