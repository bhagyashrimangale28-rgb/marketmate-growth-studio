import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Users, Sparkles, MapPin, Heart, ShoppingBag, Wallet } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { ErrorBox, Loading, PageHeader, Panel, SampleTag, SourceBadge } from "@/components/app/ui-bits";
import { useAppData } from "@/lib/store";
import { useAI } from "@/lib/use-ai";
import { pageHead } from "@/lib/meta";

export const Route = createFileRoute("/segments")({
  head: pageHead("Customer Segmentation", "See potential customer groups and get marketing tips for each."),
  component: SegmentsPage,
});

const SEGMENTS = [
  { id: "students", name: "Budget-Smart Students", age: "18–24", share: 30, location: "Near colleges, within 3 km", interests: "Trends, music, hangouts", behaviour: "Impulse buyers, love deals", prefs: "Affordable snacks, combos", budget: "Low" },
  { id: "pros", name: "Busy Young Professionals", age: "25–34", share: 28, location: "Office areas, commute routes", interests: "Fitness, productivity, food", behaviour: "Quick weekday purchases", prefs: "Healthy, ready-to-go items", budget: "Medium" },
  { id: "families", name: "Local Families", age: "30–45", share: 24, location: "Residential neighbourhoods", interests: "Kids, home, weekends", behaviour: "Planned weekend shopping", prefs: "Value packs, family combos", budget: "Medium" },
  { id: "seniors", name: "Loyal Seniors", age: "50+", share: 10, location: "Within 1 km", interests: "Health, community", behaviour: "Regular, brand-loyal", prefs: "Quality, trusted products", budget: "Medium" },
  { id: "premium", name: "Premium Seekers", age: "28–45", share: 8, location: "Upscale areas, online", interests: "Gourmet, gifting, lifestyle", behaviour: "Pay more for quality", prefs: "Premium and gift items", budget: "High" },
];
const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

function SegmentsPage() {
  const data = useAppData();
  const [sel, setSel] = useState(SEGMENTS[0]?.id ?? "");
  const ai = useAI<{ suggestions: { title: string; detail: string }[] }>("segment", data?.demoMode ?? false);
  const seg = SEGMENTS.find((s) => s.id === sel);

  return (
    <div className="space-y-6">
      <PageHeader title="Customer Segmentation" description="Potential customer groups for your business, and how to reach each one." icon={<Users className="size-5" />} />
      <div className="flex items-start gap-2 rounded-xl border bg-warning/40 p-3 text-sm text-warning-foreground"><SampleTag /> <span>These groups are illustrative sample data, not your real customers. Use them as a starting point.</span></div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <h2 className="mb-2 font-semibold">Share of potential customers</h2>
          <div className="h-64"><ResponsiveContainer><PieChart><Pie data={SEGMENTS} dataKey="share" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={2}>{SEGMENTS.map((s, i) => <Cell key={s.id} fill={COLORS[i % COLORS.length] ?? "var(--chart-1)"} />)}</Pie><Tooltip formatter={(v) => `${v}%`} /></PieChart></ResponsiveContainer></div>
          <div className="flex flex-wrap gap-3 text-xs">{SEGMENTS.map((s, i) => <span key={s.id} className="flex items-center gap-1"><span className="size-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] ?? "var(--chart-1)" }} />{s.name}</span>)}</div>
        </Panel>
        <Panel>
          <h2 className="mb-2 font-semibold">By age group</h2>
          <div className="h-64"><ResponsiveContainer><BarChart data={SEGMENTS}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="age" fontSize={12} stroke="var(--muted-foreground)" /><YAxis fontSize={12} stroke="var(--muted-foreground)" unit="%" /><Tooltip /><Bar dataKey="share" name="Share %" radius={[6, 6, 0, 0]} fill="var(--chart-1)" /></BarChart></ResponsiveContainer></div>
        </Panel>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {SEGMENTS.map((s) => (
          <button key={s.id} type="button" onClick={() => { setSel(s.id); ai.setResult(null); }} className={`rounded-2xl border bg-card p-5 text-left shadow-card transition hover:border-primary ${sel === s.id ? "border-primary ring-3 ring-primary/20" : ""}`}>
            <div className="flex items-center justify-between gap-2"><h3 className="font-semibold">{s.name}</h3><span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">{s.share}%</span></div>
            <p className="text-xs text-muted-foreground">Age {s.age}</p>
            <ul className="mt-3 space-y-1.5 text-xs">
              <li className="flex gap-2"><MapPin className="size-3.5 shrink-0 text-primary" />{s.location}</li>
              <li className="flex gap-2"><Heart className="size-3.5 shrink-0 text-primary" />{s.interests}</li>
              <li className="flex gap-2"><ShoppingBag className="size-3.5 shrink-0 text-primary" />{s.behaviour} · {s.prefs}</li>
              <li className="flex gap-2"><Wallet className="size-3.5 shrink-0 text-primary" />Budget: {s.budget}</li>
            </ul>
          </button>
        ))}
      </div>
      <Panel>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:flex sm:items-center sm:justify-between">
          <div className="min-w-0"><h2 className="font-semibold">Marketing suggestions for: {seg?.name}</h2><p className="text-sm text-muted-foreground">Select a group above, then get tailored tips.</p></div>
          <Button disabled={ai.loading || !seg} onClick={() => seg && ai.run({ business: data?.profile?.name ?? "", category: data?.profile?.category ?? "", products: data?.products.map((p) => p.name) ?? [], segment: seg.name, segmentDetails: seg })}><Sparkles className="size-4" /> Get suggestions</Button>
        </div>
        <div className="mt-4 space-y-3">
          {ai.loading && <Loading />}
          {ai.error && <ErrorBox message={ai.error} />}
          {ai.result && !ai.loading && (<>
            <SourceBadge source={ai.source} />
            <div className="grid gap-3 md:grid-cols-2">{ai.result.suggestions.map((s) => <div key={s.title} className="animate-fade-up rounded-xl bg-muted/60 p-4"><p className="font-medium">{s.title}</p><p className="mt-1 text-sm text-muted-foreground">{s.detail}</p></div>)}</div>
          </>)}
        </div>
      </Panel>
    </div>
  );
}
