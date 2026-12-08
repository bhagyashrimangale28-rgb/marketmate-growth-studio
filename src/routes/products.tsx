import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Package, Plus, Pencil, Trash2, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Empty, Field, PageHeader, Panel, selectCls } from "@/components/app/ui-bits";
import { logActivity, uid, update, useAppData, type Product } from "@/lib/store";
import { pageHead } from "@/lib/meta";

export const Route = createFileRoute("/products")({
  head: pageHead("Products & Services", "Add, edit and delete your products and services."),
  component: ProductsPage,
});

const PCATS = ["Food", "Beverages", "Combos", "Clothing", "Beauty", "Handmade", "Electronics", "Service", "Other"];
const blank: Omit<Product, "id"> = { name: "", description: "", price: 0, category: "", customers: "", benefits: "", image: "" };

function ProductsPage() {
  const data = useAppData();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(blank);
  const [priceText, setPriceText] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function openNew() { setEditId(null); setForm(blank); setPriceText(""); setErrors({}); setOpen(true); }
  function openEdit(p: Product) { setEditId(p.id); setForm(p); setPriceText(String(p.price)); setErrors({}); setOpen(true); }

  function onImage(file: File | undefined) {
    if (!file) return;
    if (file.size > 600_000) { toast.error("Please choose an image under 600 KB."); return; }
    const r = new FileReader();
    r.onload = () => setForm((f) => ({ ...f, image: String(r.result) }));
    r.readAsDataURL(file);
  }

  function save() {
    const err: Record<string, string> = {};
    const price = Number(priceText);
    if (form.name.trim().length < 2) err["name"] = "Enter a product or service name.";
    if (form.description.trim().length < 5) err["description"] = "Add a short description.";
    if (!priceText || Number.isNaN(price) || price <= 0) err["price"] = "Enter a price greater than 0.";
    if (!form.category) err["category"] = "Choose a category.";
    setErrors(err);
    if (Object.keys(err).length) return;
    const item: Product = { ...form, price, id: editId ?? uid() };
    update((d) => ({ ...d, products: editId ? d.products.map((p) => (p.id === editId ? item : p)) : [item, ...d.products] }));
    logActivity(editId ? `Product “${item.name}” updated` : `Product “${item.name}” added`);
    toast.success(editId ? "Product updated" : "Product added");
    setOpen(false);
  }

  function remove(p: Product) {
    if (!confirm(`Delete “${p.name}”?`)) return;
    update((d) => ({ ...d, products: d.products.filter((x) => x.id !== p.id) }));
    logActivity(`Product “${p.name}” deleted`);
    toast.success("Product deleted");
  }

  return (
    <div>
      <PageHeader title="Products & Services" description="Everything you sell, in one place. The AI uses these details to write about them." icon={<Package className="size-5" />}
        actions={<Button onClick={openNew}><Plus className="size-4" /> Add product</Button>} />
      {data && data.products.length === 0 && <Empty title="No products yet" text="Add your first product or service to start creating content." action={<Button onClick={openNew}><Plus className="size-4" /> Add product</Button>} />}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data?.products.map((p) => (
          <Panel key={p.id} className="flex flex-col p-0 overflow-hidden animate-fade-up">
            <div className="flex aspect-[16/9] items-center justify-center bg-secondary">
              {p.image ? <img src={p.image} alt={p.name} loading="lazy" className="h-full w-full object-cover" /> : <ImageIcon className="size-8 text-secondary-foreground/40" />}
            </div>
            <div className="flex flex-1 flex-col p-5">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                <h3 className="truncate font-semibold">{p.name}</h3>
                <span className="font-bold text-primary-deep">₹{p.price.toLocaleString("en-IN")}</span>
              </div>
              <span className="mt-1 w-fit rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">{p.category}</span>
              <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
              {p.customers && <p className="mt-2 text-xs"><span className="text-muted-foreground">For:</span> {p.customers}</p>}
              {p.benefits && <p className="text-xs"><span className="text-muted-foreground">Benefits:</span> {p.benefits}</p>}
              <div className="mt-auto flex gap-2 pt-4">
                <Button variant="outline" size="sm" onClick={() => openEdit(p)}><Pencil className="size-4" /> Edit</Button>
                <Button variant="outline" size="sm" className="text-destructive" onClick={() => remove(p)}><Trash2 className="size-4" /> Delete</Button>
              </div>
            </div>
          </Panel>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader><DialogTitle>{editId ? "Edit product" : "Add product"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Field label="Name *" error={errors["name"]}><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Description *" error={errors["description"]}><Textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Price (₹) *" error={errors["price"]}><Input inputMode="decimal" value={priceText} onChange={(e) => setPriceText(e.target.value)} /></Field>
              <Field label="Category *" error={errors["category"]}>
                <select aria-label="Category" className={selectCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option value="">Select</option>{PCATS.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
            </div>
            <Field label="Target customers"><Input value={form.customers} onChange={(e) => setForm({ ...form, customers: e.target.value })} /></Field>
            <Field label="Benefits"><Input value={form.benefits} onChange={(e) => setForm({ ...form, benefits: e.target.value })} /></Field>
            <Field label="Product image" hint="Optional, under 600 KB"><Input type="file" accept="image/*" onChange={(e) => onImage(e.target.files?.[0])} /></Field>
            {form.image && <div className="flex items-center gap-3"><img src={form.image} alt="Preview" className="size-16 rounded-lg object-cover" /><Button variant="ghost" size="sm" onClick={() => setForm({ ...form, image: "" })}>Remove image</Button></div>}
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save}>{editId ? "Save changes" : "Add product"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
