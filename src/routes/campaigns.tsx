import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Megaphone, Sparkles, Save, Trash2, RefreshCw, CalendarDays, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Empty, ErrorBox, Field, Loading, PageHeader, Panel, SampleTag, SourceBadge, selectCls } from "@/components/app/ui-bits";
import { logActivity, uid, update, useAppData, type Campaign, type CampaignPlan } from "@/lib/store";
import { useAI } from "@/lib/use-ai";
import { pageHead } from "@/lib/meta";

export const Route = createFileRoute("/campaigns")({
  head: pageHead("Campaign Planner", "Plan AI-powered marketing campaigns and save them."),
  component: CampaignsPage,
});

const OBJECTIVES = ["Increase sales", "Brand awareness", "Get new customers", "Promote a new product", "Festival promotion", "Customer loyalty"];
const DURATIONS = ["1 week", "2 weeks", "1 month", "3 months"];
const PLATFORMS = ["Instagram", "Facebook", "WhatsApp", "Google Business", "Mixed"];

function PlanView({ plan }: { plan: CampaignPlan }) {
  return (
    <div className="space-y-4 text-sm">
      <div><p className="text-xs font-semibold uppercase text-muted-foreground">Objective</p><p>{plan.objective}</p></div>
      <div><p className="text-xs font-semibold uppercase text-muted-foreground">Strategy</p><p>{plan.strategy}</p></div>
      <div><p className="text-xs font-semibold uppercase text-muted-foreground">Promotional activities</p><ul className="mt-1 list-inside list-disc">{plan.activities.map((a) => <li key={a}>{a}</li>)}</ul></div>
      <div>
        <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Budget allocation</p>
        <div className="space-y-2">{plan.budget.map((b) => (
          <div key={b.item}><div className="flex justify-between text-xs"><span>{b.item}</span><span className="font-semibold">{b.percent}%</span></div>
            <div className="mt-1 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${Math.min(100, b.percent)}%` }} /></div></div>
        ))}</div>
      </div>
      <div className="flex flex-wrap gap-4 text-xs">
        <span className="flex items-center gap-1"><CalendarDays className="size-4 text-primary" /> {plan.duration}</span>
        <span>Platforms: <b>{plan.platforms.join(", ")}</b></span>
      </div>
    </div>
  );
}

function CampaignsPage() {
  const data = useAppData();
  const ai = useAI<CampaignPlan>("campaign", data?.demoMode ?? false);
  const [f, setF] = useState({ product: "", objective: OBJECTIVES[0] ?? "", audience: "", budget: "", duration: "2 weeks", platform: "Instagram" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [viewId, setViewId] = useState<string | null>(null);

  function generate() {
    const e: Record<string, string> = {};
    if (!f.product) e["product"] = "Choose a product or service.";
    if (!f.audience.trim()) e["audience"] = "Describe your target audience.";
    const b = Number(f.budget);
    if (f.budget === "" || Number.isNaN(b) || b < 0) e["budget"] = "Enter a budget (0 or more).";
    setErrors(e);
    if (Object.keys(e).length) return;
    const p = data?.products.find((x) => x.name === f.product);
    ai.run({ business: data?.profile?.name ?? "", category: data?.profile?.category ?? "", product: f.product, price: p?.price ?? 0, objective: f.objective, audience: f.audience, budget: b, currency: "INR", duration: f.duration, platform: f.platform });
  }

  function save() {
    if (!ai.result) return;
    const c: Campaign = { id: uid(), createdAt: new Date().toISOString(), status: "planned", product: f.product, objective: f.objective, audience: f.audience, budget: Number(f.budget), duration: f.duration, platform: f.platform, plan: ai.result };
    update((d) => ({ ...d, campaigns: [c, ...d.campaigns] }));
    logActivity(`Campaign “${c.plan.name}” saved`);
    toast.success("Campaign saved");
    ai.setResult(null);
  }

  const setStatus = (id: string, status: Campaign["status"]) => update((d) => ({ ...d, campaigns: d.campaigns.map((c) => (c.id === id ? { ...c, status } : c)) }));
  const view = data?.campaigns.find((c) => c.id === viewId);

  return (
    <div className="space-y-6">
      <PageHeader title="Campaign Planner" description="Describe your goal and budget — get a complete campaign plan." icon={<Megaphone className="size-5" />} />
      <div className="grid gap-6 lg:grid-cols-5">
        <Panel className="h-fit space-y-4 lg:col-span-2">
          <Field label="Product or service *" error={errors["product"]}>
            <select aria-label="Product or service" className={selectCls} value={f.product} onChange={(e) => setF({ ...f, product: e.target.value })}>
              <option value="">Select a product</option>{data?.products.map((p) => <option key={p.id}>{p.name}</option>)}
            </select>
          </Field>
          <Field label="Campaign objective"><select aria-label="Campaign objective" className={selectCls} value={f.objective} onChange={(e) => setF({ ...f, objective: e.target.value })}>{OBJECTIVES.map((o) => <option key={o}>{o}</option>)}</select></Field>
          <Field label="Target audience *" error={errors["audience"]}><Input value={f.audience} onChange={(e) => setF({ ...f, audience: e.target.value })} placeholder="e.g. College students nearby" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Budget (₹) *" error={errors["budget"]}><Input inputMode="numeric" value={f.budget} onChange={(e) => setF({ ...f, budget: e.target.value })} placeholder="5000" /></Field>
            <Field label="Duration"><select aria-label="Duration" className={selectCls} value={f.duration} onChange={(e) => setF({ ...f, duration: e.target.value })}>{DURATIONS.map((o) => <option key={o}>{o}</option>)}</select></Field>
          </div>
          <Field label="Preferred platform"><select aria-label="Preferred platform" className={selectCls} value={f.platform} onChange={(e) => setF({ ...f, platform: e.target.value })}>{PLATFORMS.map((o) => <option key={o}>{o}</option>)}</select></Field>
          <Button className="w-full" onClick={generate} disabled={ai.loading}><Sparkles className="size-4" /> Generate Campaign Plan</Button>
        </Panel>
        <div className="lg:col-span-3">
          {ai.loading && <Loading text="Planning your campaign…" />}
          {ai.error && <ErrorBox message={ai.error} />}
          {!ai.loading && !ai.result && !ai.error && <Empty title="Your campaign plan will appear here" text="Fill in the details and press Generate Campaign Plan." />}
          {ai.result && !ai.loading && (
            <Panel className="animate-fade-up">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <SourceBadge source={ai.source} />
                <div className="flex gap-2"><Button size="sm" variant="outline" onClick={generate}><RefreshCw className="size-4" /> Regenerate</Button><Button size="sm" onClick={save}><Save className="size-4" /> Save campaign</Button></div>
              </div>
              <h2 className="mb-3 text-xl font-bold">{ai.result.name}</h2>
              <PlanView plan={ai.result} />
            </Panel>
          )}
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Saved campaigns ({data?.campaigns.length ?? 0})</h2>
        {data && data.campaigns.length === 0 && <Empty title="No campaigns yet" text="Generate a plan above and save it." />}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data?.campaigns.map((c) => (
            <Panel key={c.id} className="flex flex-col">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                <h3 className="truncate font-semibold">{c.plan.name}</h3>
                {c.sample && <SampleTag>Sample</SampleTag>}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{c.product} · {c.platform}</p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs"><span className="flex items-center gap-1"><Wallet className="size-3.5" /> ₹{c.budget.toLocaleString("en-IN")}</span><span className="flex items-center gap-1"><CalendarDays className="size-3.5" /> {c.duration}</span></div>
              <div className="mt-4 flex flex-wrap items-center gap-2 pt-1">
                <select aria-label={`Status for ${c.plan.name}`} className={`${selectCls} h-8 w-auto`} value={c.status} onChange={(e) => setStatus(c.id, e.target.value as Campaign["status"])}>
                  <option value="planned">Planned</option><option value="active">Active</option><option value="completed">Completed</option>
                </select>
                <Button size="sm" variant="outline" onClick={() => setViewId(viewId === c.id ? null : c.id)}>{viewId === c.id ? "Hide" : "View"}</Button>
                <Button size="sm" variant="ghost" className="text-destructive" aria-label={`Delete ${c.plan.name}`} onClick={() => { if (confirm("Delete this campaign?")) { update((d) => ({ ...d, campaigns: d.campaigns.filter((x) => x.id !== c.id) })); logActivity(`Campaign “${c.plan.name}” deleted`); toast.success("Campaign deleted"); } }}><Trash2 className="size-4" /></Button>
              </div>
            </Panel>
          ))}
        </div>
        {view && <Panel className="mt-4 animate-fade-up"><h3 className="mb-3 text-lg font-bold">{view.plan.name}</h3><PlanView plan={view.plan} /></Panel>}
      </section>
    </div>
  );
}
