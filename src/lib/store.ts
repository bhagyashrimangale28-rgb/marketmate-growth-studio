import { useEffect, useState, useSyncExternalStore } from "react";

export type Profile = {
  name: string; category: string; description: string; location: string;
  phone: string; email: string; audience: string; platforms: string[]; offerings: string;
};
export type Product = {
  id: string; name: string; description: string; price: number; category: string;
  customers: string; benefits: string; image: string;
};
export type Campaign = {
  id: string; createdAt: string; status: "active" | "planned" | "completed";
  product: string; objective: string; audience: string; budget: number; duration: string; platform: string;
  plan: CampaignPlan; sample?: boolean;
};
export type CampaignPlan = {
  name: string; objective: string; strategy: string; activities: string[];
  budget: { item: string; percent: number }[]; duration: string; platforms: string[];
};
export type SavedContent = { id: string; createdAt: string; product: string; platform: string; type: string; text: string };
export type Offer = { id: string; createdAt: string; title: string; type: string; details: string; message: string; product: string };
export type Activity = { id: string; at: string; text: string };

export type AppData = {
  profile: Profile | null; products: Product[]; campaigns: Campaign[];
  contents: SavedContent[]; offers: Offer[]; activities: Activity[]; demoMode: boolean;
};

const KEY = "marketmate-data-v1";
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

function sample(): AppData {
  const now = Date.now();
  const d = (days: number) => new Date(now - days * 864e5).toISOString();
  return {
    demoMode: false,
    profile: {
      name: "Green Leaf Café", category: "Café / Restaurant",
      description: "A cosy neighbourhood café serving fresh coffee, homemade bakes and healthy breakfast bowls.",
      location: "Pune, Maharashtra", phone: "+91 98765 43210", email: "hello@greenleafcafe.in",
      audience: "College students, young professionals and families nearby", platforms: ["Instagram", "WhatsApp"],
      offerings: "Coffee, bakery items, breakfast bowls, catering for small events",
    },
    products: [
      { id: "p1", name: "Signature Cold Coffee", description: "Creamy cold coffee made with locally roasted beans.", price: 180, category: "Beverages", customers: "Students and young professionals", benefits: "Refreshing, energising, made fresh", image: "" },
      { id: "p2", name: "Healthy Breakfast Bowl", description: "Oats, fresh fruits, nuts and honey.", price: 240, category: "Food", customers: "Health-conscious office goers", benefits: "Nutritious, filling, quick to serve", image: "" },
      { id: "p3", name: "Weekend Brunch Combo", description: "Sandwich, fries and any beverage.", price: 399, category: "Combos", customers: "Families and friend groups", benefits: "Great value, shareable", image: "" },
    ],
    campaigns: [
      { id: "c1", sample: true, createdAt: d(20), status: "completed", product: "Signature Cold Coffee", objective: "Increase sales", audience: "College students", budget: 3000, duration: "2 weeks", platform: "Instagram",
        plan: { name: "Summer Chill Fest", objective: "Increase cold coffee sales by attracting students", strategy: "Instagram Reels and story polls showing the coffee being made, plus a student ID discount.", activities: ["Daily Reels", "Student ID 10% off", "Story polls"], budget: [{ item: "Instagram ads", percent: 60 }, { item: "Content creation", percent: 25 }, { item: "Discounts", percent: 15 }], duration: "2 weeks", platforms: ["Instagram"] } },
      { id: "c2", sample: true, createdAt: d(6), status: "active", product: "Healthy Breakfast Bowl", objective: "Brand awareness", audience: "Office goers", budget: 5000, duration: "1 month", platform: "Facebook",
        plan: { name: "Fuel Your Morning", objective: "Make the café the go-to breakfast stop for office workers", strategy: "Targeted Facebook ads around office areas and a WhatsApp pre-order list.", activities: ["Morning Facebook ads", "WhatsApp pre-orders", "Loyalty card"], budget: [{ item: "Facebook ads", percent: 55 }, { item: "WhatsApp promotion", percent: 20 }, { item: "Loyalty rewards", percent: 25 }], duration: "1 month", platforms: ["Facebook", "WhatsApp"] } },
    ],
    contents: [], offers: [],
    activities: [
      { id: "a1", at: d(6), text: "Campaign “Fuel Your Morning” started (sample)" },
      { id: "a2", at: d(20), text: "Campaign “Summer Chill Fest” created (sample)" },
    ],
  };
}

let state: AppData | null = null;
const listeners = new Set<() => void>();

function load(): AppData {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? (JSON.parse(raw) as AppData) : sample();
  } catch {
    state = sample();
  }
  return state;
}

export function update(fn: (d: AppData) => AppData) {
  state = fn(load());
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full */ }
  listeners.forEach((l) => l());
}

export function logActivity(text: string) {
  update((d) => ({ ...d, activities: [{ id: uid(), at: new Date().toISOString(), text }, ...d.activities].slice(0, 30) }));
}

export function resetData(withSample: boolean) {
  const empty: AppData = { profile: null, products: [], campaigns: [], contents: [], offers: [], activities: [], demoMode: false };
  update(() => (withSample ? sample() : empty));
}

const EMPTY: AppData = { profile: null, products: [], campaigns: [], contents: [], offers: [], activities: [], demoMode: false };

/** Returns stored data; null until the browser has loaded it (avoids hydration mismatch). */
export function useAppData(): AppData | null {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const data = useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    () => (ready ? load() : EMPTY),
    () => EMPTY,
  );
  return ready ? data : null;
}

/** Deterministic simulated metrics for a campaign (demo only, not real data). */
export function simulateMetrics(c: Campaign) {
  let h = 0;
  for (const ch of c.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const f = 0.8 + (h % 40) / 100;
  const reach = Math.round(c.budget * 4.2 * f);
  const engagement = Math.round(reach * (0.06 + (h % 5) / 100));
  const clicks = Math.round(engagement * 0.35);
  const conversions = Math.round(clicks * (0.08 + (h % 7) / 100));
  return { reach, engagement, clicks, conversions, conversionRate: clicks ? +(conversions / clicks * 100).toFixed(1) : 0 };
}
