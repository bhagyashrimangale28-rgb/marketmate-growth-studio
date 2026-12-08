import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Store, Save, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, PageHeader, Panel, selectCls } from "@/components/app/ui-bits";
import { logActivity, resetData, update, useAppData, type Profile } from "@/lib/store";
import { pageHead } from "@/lib/meta";

export const Route = createFileRoute("/profile")({
  head: pageHead("Business Profile", "Create and edit your business profile."),
  component: ProfilePage,
});

const CATEGORIES = ["Café / Restaurant", "Retail Shop", "Bakery", "Home-based Business", "Beauty & Salon", "Clothing & Fashion", "Grocery", "Services", "Other"];
const PLATFORMS = ["Instagram", "Facebook", "WhatsApp", "YouTube", "Google Business"];
const blank: Profile = { name: "", category: "", description: "", location: "", phone: "", email: "", audience: "", platforms: [], offerings: "" };

function ProfilePage() {
  const data = useAppData();
  const [form, setForm] = useState<Profile>(blank);
  const [errors, setErrors] = useState<Partial<Record<keyof Profile, string>>>({});
  useEffect(() => { if (data) setForm(data.profile ?? blank); }, [data?.profile]);

  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setForm((f) => ({ ...f, [k]: v }));

  function save(e: React.FormEvent) {
    e.preventDefault();
    const err: typeof errors = {};
    if (form.name.trim().length < 2) err.name = "Please enter your business name.";
    if (!form.category) err.category = "Please choose a category.";
    if (form.description.trim().length < 10) err.description = "Describe your business in at least 10 characters.";
    if (!form.location.trim()) err.location = "Please enter your location.";
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) err.email = "Please enter a valid email.";
    if (form.phone && !/^[+\d][\d\s-]{6,}$/.test(form.phone)) err.phone = "Please enter a valid phone number.";
    if (!form.audience.trim()) err.audience = "Who are your customers?";
    if (form.platforms.length === 0) err.platforms = "Pick at least one platform.";
    setErrors(err);
    if (Object.keys(err).length) { toast.error("Please fix the highlighted fields."); return; }
    const isNew = !data?.profile;
    update((d) => ({ ...d, profile: form }));
    logActivity(isNew ? `Business profile “${form.name}” created` : `Business profile updated`);
    toast.success("Profile saved");
  }

  return (
    <div>
      <PageHeader title="Business Profile" description="Tell MarketMate AI about your business so every suggestion fits you." icon={<Store className="size-5" />} />
      <form onSubmit={save} noValidate className="grid gap-6 lg:grid-cols-3">
        <Panel className="space-y-4 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Business name *" error={errors.name}><Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Green Leaf Café" /></Field>
            <Field label="Business category *" error={errors.category}>
              <select aria-label="Business category" className={selectCls} value={form.category} onChange={(e) => set("category", e.target.value)}>
                <option value="">Select category</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Business description *" error={errors.description}><Textarea rows={3} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="What do you sell and what makes you special?" /></Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Location *" error={errors.location}><Input value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="City, State" /></Field>
            <Field label="Phone" error={errors.phone}><Input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+91…" /></Field>
            <Field label="Email" error={errors.email}><Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@business.com" /></Field>
          </div>
          <Field label="Target audience *" error={errors.audience}><Input value={form.audience} onChange={(e) => set("audience", e.target.value)} placeholder="e.g. Students and young families nearby" /></Field>
          <Field label="Products and services" hint="A short summary. Add full details on the Products page."><Textarea rows={2} value={form.offerings} onChange={(e) => set("offerings", e.target.value)} /></Field>
          <div>
            <p className="mb-2 text-sm font-medium">Preferred social media platforms *</p>
            <div className="flex flex-wrap gap-3">
              {PLATFORMS.map((pl) => (
                <label key={pl} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
                  <Checkbox checked={form.platforms.includes(pl)} onCheckedChange={(v) => set("platforms", v ? [...form.platforms, pl] : form.platforms.filter((x) => x !== pl))} /> {pl}
                </label>
              ))}
            </div>
            {errors.platforms && <p className="mt-1 text-xs text-destructive">{errors.platforms}</p>}
          </div>
          <Button type="submit"><Save className="size-4" /> Save profile</Button>
        </Panel>
        <Panel className="h-fit space-y-3">
          <h2 className="font-semibold">Your data</h2>
          <p className="text-sm text-muted-foreground">Everything is saved in this browser so the demo works without an account. Sample campaigns are labelled as sample.</p>
          <Button type="button" variant="outline" className="w-full" onClick={() => { resetData(true); toast.success("Sample data loaded"); }}><RotateCcw className="size-4" /> Load sample data</Button>
          <Button type="button" variant="outline" className="w-full text-destructive" onClick={() => { if (confirm("Delete all saved data in this browser?")) { resetData(false); toast.success("All data cleared"); } }}><Trash2 className="size-4" /> Clear all data</Button>
        </Panel>
      </form>
    </div>
  );
}
