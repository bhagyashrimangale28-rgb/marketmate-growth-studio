import { createFileRoute, Link } from "@tanstack/react-router";
import { Package, Megaphone, Eye, BadgePercent, PenLine, Lightbulb, Store, ArrowRight, Activity, Users } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Panel, SampleTag } from "@/components/app/ui-bits";
import { simulateMetrics, useAppData } from "@/lib/store";
import { pageHead } from "@/lib/meta";

export const Route = createFileRoute("/")({
  head: pageHead("Dashboard", "Your marketing overview: products, campaigns, reach and AI recommendations."),
  component: Dashboard,
});

function Stat({ label, value, icon: Icon, note }: { label: string; value: string | number; icon: typeof Package; note?: string }) {
  return (
    <Panel className="animate-fade-up">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary-deep"><Icon className="size-4" /></span>
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight text-foreground">{value}</p>
      {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
    </Panel>
  );
}

function Dashboard() {
  const data = useAppData();
  if (!data) return <div className="h-96 animate-pulse rounded-2xl bg-muted" />;
  const metrics = data.campaigns.map((c) => ({ c, m: simulateMetrics(c) }));
  const reach = metrics.reduce((a, x) => a + x.m.reach, 0);
  const weekly = Array.from({ length: 7 }, (_, i) => {
    const base = metrics.reduce((a, x) => a + x.m.engagement, 0) / 7;
    return { day: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i] ?? "", engagement: Math.round(base * (0.7 + ((i * 37) % 10) / 15)) };
  });
  const p = data.profile;
  return (
    <div className="space-y-6">
      <section className="bg-hero animate-fade-up overflow-hidden rounded-3xl p-6 text-navy-foreground sm:p-8">
        <p className="text-sm font-medium opacity-80">Welcome back 👋</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">{p ? p.name : "Set up your business"}</h1>
        <p className="mt-2 max-w-2xl text-sm opacity-85">
          {p ? `${p.category} · ${p.location} — ${p.description}` : "Create your business profile so MarketMate AI can tailor content, campaigns and offers to you."}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button asChild><Link to="/content"><PenLine className="size-4" /> Create a post</Link></Button>
          <Button asChild variant="secondary"><Link to="/campaigns"><Megaphone className="size-4" /> Plan a campaign</Link></Button>
          <Button asChild variant="secondary"><Link to="/offers"><BadgePercent className="size-4" /> Create an offer</Link></Button>
          {!p && <Button asChild variant="secondary"><Link to="/profile"><Store className="size-4" /> Create profile</Link></Button>}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total products" value={data.products.length} icon={Package} />
        <Stat label="Total campaigns" value={data.campaigns.length} icon={Megaphone} note={`${data.campaigns.filter((c) => c.status === "active").length} active`} />
        <Stat label="Estimated reach" value={reach.toLocaleString("en-IN")} icon={Eye} note="Simulated estimate, not real data" />
        <Stat label="Promotional offers" value={data.offers.length} icon={BadgePercent} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-semibold">Engagement overview</h2><SampleTag>Simulated</SampleTag>
          </div>
          {metrics.length === 0 ? <p className="py-16 text-center text-sm text-muted-foreground">Save a campaign to see engagement estimates.</p> : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weekly}>
                  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} /><stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={12} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                  <Tooltip />
                  <Area type="monotone" dataKey="engagement" stroke="var(--chart-1)" strokeWidth={2} fill="url(#g)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>
        <Panel>
          <h2 className="mb-3 font-semibold">Business profile</h2>
          {p ? (
            <dl className="space-y-2 text-sm">
              {[["Category", p.category], ["Location", p.location], ["Audience", p.audience], ["Platforms", p.platforms.join(", ")]].map(([k, v]) => (
                <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-medium">{v || "—"}</dd></div>
              ))}
            </dl>
          ) : <p className="text-sm text-muted-foreground">No profile yet.</p>}
          <Button asChild variant="outline" size="sm" className="mt-4"><Link to="/profile">{p ? "Edit profile" : "Create profile"} <ArrowRight className="size-4" /></Link></Button>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><Activity className="size-4 text-primary" /> Recent activity</h2>
          {data.activities.length === 0 ? <p className="text-sm text-muted-foreground">Your actions will appear here.</p> : (
            <ul className="space-y-3">
              {data.activities.slice(0, 6).map((a) => (
                <li key={a.id} className="flex gap-3 text-sm"><span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" /><span className="min-w-0 flex-1">{a.text}</span><span className="shrink-0 text-xs text-muted-foreground">{new Date(a.at).toLocaleDateString()}</span></li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel>
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><Lightbulb className="size-4 text-primary" /> Quick recommendations</h2>
          <ul className="space-y-3 text-sm">
            {data.products.length === 0 && <li>Add your products so the AI can write about them.</li>}
            {data.campaigns.length < 2 && <li>Plan at least two campaigns to compare what works best.</li>}
            {data.offers.length === 0 && <li>Create a first-time customer offer to attract new buyers.</li>}
            <li>Post short videos 3–4 times a week to grow engagement.</li>
            <li className="flex items-center gap-2"><Users className="size-4 text-primary" /> Check <Link to="/segments" className="font-medium text-primary underline-offset-2 hover:underline">customer groups</Link> to target better.</li>
          </ul>
          <Button asChild size="sm" className="mt-4"><Link to="/recommendations">Get AI recommendations <ArrowRight className="size-4" /></Link></Button>
        </Panel>
      </div>
    </div>
  );
}
