import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PenLine, Sparkles, RefreshCw, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CopyButton, Empty, ErrorBox, Field, Loading, PageHeader, Panel, SourceBadge, selectCls } from "@/components/app/ui-bits";
import { logActivity, uid, update, useAppData } from "@/lib/store";
import { useAI } from "@/lib/use-ai";
import { pageHead } from "@/lib/meta";

export const Route = createFileRoute("/content")({
  head: pageHead("AI Content Generator", "Generate captions, posts, headlines, hashtags and WhatsApp messages with AI."),
  component: ContentPage,
});

type Out = { headline: string; caption: string; description: string; hashtags: string[]; cta: string[] };
const PLATFORMS = ["Instagram", "Facebook", "WhatsApp"];
const TYPES = ["Caption", "Advertisement", "Promotional post", "Product description", "WhatsApp marketing message"];
const TONES = ["Professional", "Friendly", "Creative", "Persuasive", "Attractive"];

function ContentPage() {
  const data = useAppData();
  const ai = useAI<Out>("content", data?.demoMode ?? false);
  const [productId, setProductId] = useState("");
  const [platform, setPlatform] = useState("Instagram");
  const [type, setType] = useState("Caption");
  const [tone, setTone] = useState("Friendly");
  const [extra, setExtra] = useState("");
  const [err, setErr] = useState("");

  const product = data?.products.find((p) => p.id === productId);

  function generate() {
    if (!product) { setErr("Please choose a product or service first."); return; }
    setErr("");
    ai.run({
      business: data?.profile?.name ?? "", category: data?.profile?.category ?? "", location: data?.profile?.location ?? "",
      product: product.name, details: product.description, price: product.price, benefits: product.benefits, customers: product.customers,
      platform, contentType: type, tone, extraInstructions: extra,
    });
  }
  const r = ai.result;
  const full = r ? `${r.headline}\n\n${r.caption}\n\n${r.description}\n\n${r.hashtags.join(" ")}\n\n${r.cta.join(" • ")}` : "";

  function saveContent() {
    if (!r || !product) return;
    update((d) => ({ ...d, contents: [{ id: uid(), createdAt: new Date().toISOString(), product: product.name, platform, type, text: full }, ...d.contents] }));
    logActivity(`${platform} ${type.toLowerCase()} saved for “${product.name}”`);
    toast.success("Content saved");
  }

  return (
    <div>
      <PageHeader title="AI Content Generator" description="Create ready-to-post marketing content in seconds." icon={<PenLine className="size-5" />} />
      <div className="grid gap-6 lg:grid-cols-5">
        <Panel className="h-fit space-y-4 lg:col-span-2">
          {data && data.products.length === 0 ? <p className="text-sm text-muted-foreground">Add a product on the Products page first.</p> : null}
          <Field label="Product or service *" error={err || undefined}>
            <select aria-label="Product or service" className={selectCls} value={productId} onChange={(e) => setProductId(e.target.value)}>
              <option value="">Select a product</option>{data?.products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </Field>
          <Field label="Platform"><select aria-label="Platform" className={selectCls} value={platform} onChange={(e) => setPlatform(e.target.value)}>{PLATFORMS.map((x) => <option key={x}>{x}</option>)}</select></Field>
          <Field label="Content type"><select aria-label="Content type" className={selectCls} value={type} onChange={(e) => setType(e.target.value)}>{TYPES.map((x) => <option key={x}>{x}</option>)}</select></Field>
          <div>
            <p className="mb-2 text-sm font-medium">Tone</p>
            <div className="flex flex-wrap gap-2">
              {TONES.map((t) => <Button key={t} type="button" size="sm" variant={tone === t ? "default" : "outline"} onClick={() => setTone(t)}>{t}</Button>)}
            </div>
          </div>
          <Field label="Extra instructions (optional)"><Textarea rows={2} value={extra} onChange={(e) => setExtra(e.target.value)} placeholder="e.g. mention our weekend offer" /></Field>
          <Button className="w-full" onClick={generate} disabled={ai.loading}><Sparkles className="size-4" /> Generate Content</Button>
        </Panel>

        <div className="space-y-4 lg:col-span-3">
          {ai.loading && <Loading />}
          {ai.error && <ErrorBox message={ai.error} />}
          {!ai.loading && !r && !ai.error && <Empty title="Your content will appear here" text="Choose a product, platform and tone, then press Generate Content." />}
          {r && !ai.loading && (
            <Panel className="animate-fade-up space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <SourceBadge source={ai.source} />
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={generate}><RefreshCw className="size-4" /> Regenerate</Button>
                  <CopyButton text={full} label="Copy all" />
                  <Button size="sm" onClick={saveContent}><Save className="size-4" /> Save</Button>
                </div>
              </div>
              {[["Headline", r.headline], ["Caption / message", r.caption], ["Promotional description", r.description]].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-muted/60 p-4">
                  <div className="mb-1 flex items-center justify-between gap-2"><span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{k}</span><CopyButton text={v ?? ""} /></div>
                  <p className="whitespace-pre-line text-sm">{v}</p>
                </div>
              ))}
              <div className="rounded-xl bg-muted/60 p-4">
                <div className="mb-2 flex items-center justify-between"><span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Hashtags</span><CopyButton text={r.hashtags.join(" ")} /></div>
                <div className="flex flex-wrap gap-1.5">{r.hashtags.map((h) => <span key={h} className="rounded-full bg-secondary px-2.5 py-0.5 text-xs text-secondary-foreground">{h}</span>)}</div>
              </div>
              <div className="rounded-xl bg-muted/60 p-4">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Call-to-action ideas</span>
                <ul className="mt-2 list-inside list-disc text-sm">{r.cta.map((c) => <li key={c}>{c}</li>)}</ul>
              </div>
            </Panel>
          )}
          {data && data.contents.length > 0 && (
            <Panel>
              <h2 className="mb-3 font-semibold">Saved content ({data.contents.length})</h2>
              <ul className="space-y-3">
                {data.contents.map((c) => (
                  <li key={c.id} className="rounded-xl border p-3">
                    <div className="mb-1 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                      <span className="truncate text-sm font-medium">{c.product} · {c.platform} · {c.type}</span>
                      <div className="flex gap-1"><CopyButton text={c.text} />
                        <Button size="sm" variant="ghost" aria-label="Delete saved content" onClick={() => update((d) => ({ ...d, contents: d.contents.filter((x) => x.id !== c.id) }))}><Trash2 className="size-4" /></Button></div>
                    </div>
                    <p className="line-clamp-3 whitespace-pre-line text-xs text-muted-foreground">{c.text}</p>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
