import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BadgePercent, Sparkles, Save, Trash2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CopyButton, Empty, ErrorBox, Field, Loading, PageHeader, Panel, SourceBadge, selectCls } from "@/components/app/ui-bits";
import { logActivity, uid, update, useAppData } from "@/lib/store";
import { useAI } from "@/lib/use-ai";
import { pageHead } from "@/lib/meta";

export const Route = createFileRoute("/offers")({
  head: pageHead("Offers & Discounts", "Generate, customise and save promotional offers."),
  component: OffersPage,
});

type O = { title: string; type: string; details: string; message: string };

function OffersPage() {
  const data = useAppData();
  const ai = useAI<{ offers: O[] }>("offers", data?.demoMode ?? false);
  const [product, setProduct] = useState("");
  const [price, setPrice] = useState("");
  const [occasion, setOccasion] = useState("");
  const [err, setErr] = useState<Record<string, string>>({});
  const [drafts, setDrafts] = useState<O[]>([]);

  async function generate() {
    const e: Record<string, string> = {};
    if (!product.trim()) e["product"] = "Choose or type a product.";
    const p = Number(price);
    if (!price || Number.isNaN(p) || p <= 0) e["price"] = "Enter a price greater than 0.";
    setErr(e);
    if (Object.keys(e).length) return;
    await ai.run({ business: data?.profile?.name ?? "", product, price: p, currency: "INR", occasion });
  }
  useEffect(() => { setDrafts(ai.result?.offers ?? []); }, [ai.result]);

  function edit(i: number, k: keyof O, v: string) { setDrafts((d) => d.map((o, j) => (j === i ? { ...o, [k]: v } : o))); }
  function save(o: O) {
    update((d) => ({ ...d, offers: [{ ...o, id: uid(), createdAt: new Date().toISOString(), product }, ...d.offers] }));
    logActivity(`Offer “${o.title}” saved for ${product}`);
    toast.success("Offer saved");
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Offers & Discounts" description="Enter your price and get smart offer ideas you can edit and save." icon={<BadgePercent className="size-5" />} />
      <Panel>
        <div className="grid gap-4 md:grid-cols-4 md:items-end">
          <Field label="Product *" error={err["product"]}>
            <select aria-label="Product" className={selectCls} value={product} onChange={(e) => { setProduct(e.target.value); const p = data?.products.find((x) => x.name === e.target.value); if (p) setPrice(String(p.price)); }}>
              <option value="">Select a product</option>{data?.products.map((p) => <option key={p.id}>{p.name}</option>)}
            </select>
          </Field>
          <Field label="Price (₹) *" error={err["price"]}><Input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} /></Field>
          <Field label="Occasion (optional)"><Input value={occasion} onChange={(e) => setOccasion(e.target.value)} placeholder="e.g. Diwali, Summer" /></Field>
          <Button onClick={() => { void generate(); }} disabled={ai.loading}><Sparkles className="size-4" /> Generate offers</Button>
        </div>
      </Panel>
      {ai.loading && <Loading text="Creating offer ideas…" />}
      {ai.error && <ErrorBox message={ai.error} />}
      {drafts.length > 0 && !ai.loading && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2"><SourceBadge source={ai.source} /><Button size="sm" variant="outline" onClick={() => { void generate(); }}><RefreshCw className="size-4" /> Regenerate</Button></div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {drafts.map((o, i) => (
              <Panel key={i} className="animate-fade-up space-y-2">
                <span className="w-fit rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">{o.type}</span>
                <Input aria-label="Offer title" className="font-semibold" value={o.title} onChange={(e) => edit(i, "title", e.target.value)} />
                <Input aria-label="Discount details" value={o.details} onChange={(e) => edit(i, "details", e.target.value)} />
                <Textarea aria-label="Promotional message" rows={3} value={o.message} onChange={(e) => edit(i, "message", e.target.value)} />
                <div className="flex gap-2"><Button size="sm" onClick={() => save(o)}><Save className="size-4" /> Save</Button><CopyButton text={`${o.title}\n${o.details}\n${o.message}`} /></div>
              </Panel>
            ))}
          </div>
        </div>
      )}
      <section>
        <h2 className="mb-3 text-lg font-semibold">Saved offers ({data?.offers.length ?? 0})</h2>
        {data && data.offers.length === 0 && <Empty title="No saved offers" text="Generate offers above, adjust them, and save the ones you like." />}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data?.offers.map((o) => (
            <Panel key={o.id}>
              <p className="text-xs text-muted-foreground">{o.product} · {o.type}</p>
              <h3 className="font-semibold">{o.title}</h3>
              <p className="text-sm font-medium text-primary-deep">{o.details}</p>
              <p className="mt-1 text-sm text-muted-foreground">{o.message}</p>
              <div className="mt-3 flex gap-2"><CopyButton text={`${o.title}\n${o.details}\n${o.message}`} />
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => { update((d) => ({ ...d, offers: d.offers.filter((x) => x.id !== o.id) })); toast.success("Offer deleted"); }}><Trash2 className="size-4" /> Delete</Button></div>
            </Panel>
          ))}
        </div>
      </section>
    </div>
  );
}
