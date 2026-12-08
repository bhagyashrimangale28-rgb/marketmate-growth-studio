import { createFileRoute, Link } from "@tanstack/react-router";
import { BarChart3, Megaphone, PlayCircle, Eye, Heart, MousePointerClick, Target } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Empty, PageHeader, Panel, SampleTag } from "@/components/app/ui-bits";
import { simulateMetrics, useAppData } from "@/lib/store";
import { pageHead } from "@/lib/meta";

export const Route = createFileRoute("/analytics")({
  head: pageHead("Marketing Analytics", "Campaign performance, reach, engagement, clicks and conversions (simulated)."),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const data = useAppData();
  if (!data) return <div className="h-96 animate-pulse rounded-2xl bg-muted" />;
  const rows = data.campaigns.map((c) => ({ name: c.plan.name, status: c.status, budget: c.budget, ...simulateMetrics(c) }));
  const sum = (k: "reach" | "engagement" | "clicks" | "conversions") => rows.reduce((a, r) => a + r[k], 0);
  const totalClicks = sum("clicks");
  const stats = [
    { label: "Total campaigns", v: rows.length, icon: Megaphone },
    { label: "Active campaigns", v: rows.filter((r) => r.status === "active").length, icon: PlayCircle },
    { label: "Estimated reach", v: sum("reach").toLocaleString("en-IN"), icon: Eye },
    { label: "Engagement", v: sum("engagement").toLocaleString("en-IN"), icon: Heart },
    { label: "Clicks", v: totalClicks.toLocaleString("en-IN"), icon: MousePointerClick },
    { label: "Conversions", v: `${sum("conversions")} (${totalClicks ? ((sum("conversions") / totalClicks) * 100).toFixed(1) : 0}%)`, icon: Target },
  ];
  const trend = Array.from({ length: 8 }, (_, i) => ({ week: `W${i + 1}`, reach: Math.round((sum("reach") / 8) * (0.6 + i * 0.08)), clicks: Math.round((totalClicks / 8) * (0.5 + i * 0.1)) }));

  return (
    <div className="space-y-6">
      <PageHeader title="Marketing Analytics" description="How your campaigns are estimated to perform." icon={<BarChart3 className="size-5" />} />
      <div className="flex items-start gap-2 rounded-xl border bg-warning/40 p-3 text-sm text-warning-foreground"><SampleTag>Simulated</SampleTag><span>No social media accounts are connected. These figures are simulated estimates based on each campaign's budget — not real results.</span></div>
      {rows.length === 0 ? <Empty title="No campaigns to analyse" text="Save a campaign to see simulated performance." action={<Button asChild><Link to="/campaigns">Plan a campaign</Link></Button>} /> : (<>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
          {stats.map((s) => <Panel key={s.label} className="p-4"><s.icon className="size-4 text-primary" /><p className="mt-2 text-xl font-bold">{s.v}</p><p className="text-xs text-muted-foreground">{s.label}</p></Panel>)}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel><h2 className="mb-3 font-semibold">Campaign comparison</h2>
            <div className="h-72"><ResponsiveContainer><BarChart data={rows}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="name" fontSize={11} stroke="var(--muted-foreground)" /><YAxis fontSize={11} stroke="var(--muted-foreground)" /><Tooltip /><Legend /><Bar dataKey="engagement" name="Engagement" fill="var(--chart-1)" radius={[4, 4, 0, 0]} /><Bar dataKey="clicks" name="Clicks" fill="var(--chart-2)" radius={[4, 4, 0, 0]} /><Bar dataKey="conversions" name="Conversions" fill="var(--chart-5)" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div>
          </Panel>
          <Panel><h2 className="mb-3 font-semibold">Reach & clicks trend</h2>
            <div className="h-72"><ResponsiveContainer><LineChart data={trend}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="week" fontSize={11} stroke="var(--muted-foreground)" /><YAxis fontSize={11} stroke="var(--muted-foreground)" /><Tooltip /><Legend /><Line dataKey="reach" name="Reach" stroke="var(--chart-1)" strokeWidth={2} /><Line dataKey="clicks" name="Clicks" stroke="var(--chart-4)" strokeWidth={2} /></LineChart></ResponsiveContainer></div>
          </Panel>
        </div>
        <Panel className="overflow-x-auto">
          <h2 className="mb-3 font-semibold">Campaign performance summary</h2>
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="py-2">Campaign</th><th>Status</th><th>Budget</th><th>Reach</th><th>Engagement</th><th>Clicks</th><th>Conv. rate</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.name} className="border-b last:border-0"><td className="py-2 font-medium">{r.name}</td><td className="capitalize">{r.status}</td><td>₹{r.budget.toLocaleString("en-IN")}</td><td>{r.reach.toLocaleString("en-IN")}</td><td>{r.engagement.toLocaleString("en-IN")}</td><td>{r.clicks}</td><td>{r.conversionRate}%</td></tr>)}</tbody>
          </table>
        </Panel>
      </>)}
    </div>
  );
}
