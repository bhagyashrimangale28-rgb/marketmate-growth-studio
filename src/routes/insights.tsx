import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Briefcase, Target, Coins, HeartHandshake, Scale, Rocket, Plus, Trash2, Check, Minus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader, Panel, SampleTag } from "@/components/app/ui-bits";
import { pageHead } from "@/lib/meta";

export const Route = createFileRoute("/insights")({
  head: pageHead("Business Insights", "Who MarketMate AI serves, how it earns, its benefits, competitors and growth plans."),
  component: InsightsPage,
});

const COMPARE = [
  { k: "Affordability", us: "Low monthly cost, free plan", agency: "Usually expensive retainers", tools: "Mixed; paid tiers" },
  { k: "Ease of use", us: "Simple, guided forms", agency: "Done for you, slow back-and-forth", tools: "Learning curve" },
  { k: "AI assistance", us: "Built in for content, plans, offers", agency: "Depends on agency", tools: "Often limited" },
  { k: "Small-business fit", us: "Designed for local shops & cafés", agency: "Often aimed at bigger brands", tools: "Generic" },
];
type Comp = { id: string; name: string; price: string; strength: string; weakness: string };
const KEY = "marketmate-competitors";

function InsightsPage() {
  const [comps, setComps] = useState<Comp[]>(() => []);
  const [loaded, setLoaded] = useState(false);
  const [f, setF] = useState({ name: "", price: "", strength: "", weakness: "" });
  useLoad(setComps, setLoaded);

  function add() {
    if (!f.name.trim()) { toast.error("Enter the competitor's name."); return; }
    const next = [...comps, { ...f, id: Date.now().toString(36) }];
    setComps(next); localStorage.setItem(KEY, JSON.stringify(next)); setF({ name: "", price: "", strength: "", weakness: "" });
    toast.success("Competitor added");
  }
  function del(id: string) { const next = comps.filter((c) => c.id !== id); setComps(next); localStorage.setItem(KEY, JSON.stringify(next)); }

  const cards = [
    { icon: Target, title: "Target customers", body: "Small businesses, local shops, cafés, restaurants, startups and home-based businesses that want to grow online without a marketing team." },
    { icon: Coins, title: "Revenue model", body: "Freemium: a free starter plan with limited AI generations, premium monthly subscriptions for unlimited content and campaigns, and add-on services such as done-for-you campaign setup." },
    { icon: HeartHandshake, title: "Customer benefits", body: "Affordable marketing, hours saved every week, AI-written content, better customer targeting and ready-made campaign plans." },
    { icon: Rocket, title: "Business expansion", body: "Grow to more cities and industries (salons, gyms, tutors), add regional languages like Hindi and Marathi, connect real social accounts for live analytics, and partner with local business associations." },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Business Insights" description="The business case behind MarketMate AI." icon={<Briefcase className="size-5" />} />
      <div className="grid gap-4 md:grid-cols-2">
        {cards.map((c) => <Panel key={c.title}><c.icon className="size-5 text-primary" /><h2 className="mt-2 font-semibold">{c.title}</h2><p className="mt-1 text-sm text-muted-foreground">{c.body}</p></Panel>)}
      </div>
      <Panel>
        <div className="mb-3 flex flex-wrap items-center gap-2"><Coins className="size-5 text-primary" /><h2 className="font-semibold">Pricing plans</h2><SampleTag>Illustrative</SampleTag></div>
        <div className="grid gap-3 md:grid-cols-3">
          {[["Free", "₹0", "10 AI generations / month, 1 campaign"], ["Growth", "₹499/mo", "Unlimited content, 10 campaigns, offers"], ["Pro", "₹999/mo", "Everything + analytics & priority support"]].map(([n, p, d]) => (
            <div key={n} className="rounded-xl border p-4"><p className="font-semibold">{n}</p><p className="text-2xl font-bold text-primary-deep">{p}</p><p className="mt-1 text-sm text-muted-foreground">{d}</p></div>
          ))}
        </div>
      </Panel>
      <Panel className="overflow-x-auto">
        <div className="mb-3 flex flex-wrap items-center gap-2"><Scale className="size-5 text-primary" /><h2 className="font-semibold">Competitor comparison</h2><SampleTag>Illustrative, not verified statistics</SampleTag></div>
        <table className="w-full min-w-[600px] text-sm">
          <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="py-2">Factor</th><th>MarketMate AI</th><th>Traditional agencies</th><th>Generic social media tools</th></tr></thead>
          <tbody>{COMPARE.map((r) => <tr key={r.k} className="border-b last:border-0"><td className="py-2 font-medium">{r.k}</td><td><span className="flex items-center gap-1"><Check className="size-4 text-primary" />{r.us}</span></td><td><span className="flex items-center gap-1"><Minus className="size-4 text-muted-foreground" />{r.agency}</span></td><td>{r.tools}</td></tr>)}</tbody>
        </table>
      </Panel>
      <Panel>
        <h2 className="font-semibold">Your local competitors</h2>
        <p className="mb-3 text-sm text-muted-foreground">Add competitors you know about to compare at a glance. Saved in this browser.</p>
        <div className="grid gap-2 md:grid-cols-5">
          <Input aria-label="Competitor name" placeholder="Name *" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <Input aria-label="Price range" placeholder="Price range" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} />
          <Input aria-label="Strength" placeholder="Their strength" value={f.strength} onChange={(e) => setF({ ...f, strength: e.target.value })} />
          <Input aria-label="Weakness" placeholder="Their weakness" value={f.weakness} onChange={(e) => setF({ ...f, weakness: e.target.value })} />
          <Button onClick={add}><Plus className="size-4" /> Add</Button>
        </div>
        {loaded && comps.length > 0 && (
          <ul className="mt-4 divide-y">{comps.map((c) => (
            <li key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-2 text-sm">
              <span className="min-w-0"><b>{c.name}</b> {c.price && `· ${c.price}`} {c.strength && `· 👍 ${c.strength}`} {c.weakness && `· 👎 ${c.weakness}`}</span>
              <Button size="sm" variant="ghost" aria-label={`Delete ${c.name}`} onClick={() => del(c.id)}><Trash2 className="size-4" /></Button>
            </li>))}</ul>
        )}
      </Panel>
    </div>
  );
}

function useLoad(set: (c: Comp[]) => void, done: (b: boolean) => void) {
  useEffect(() => {
    try { set(JSON.parse(localStorage.getItem(KEY) ?? "[]") as Comp[]); } catch { set([]); }
    done(true);
  }, []);
}
