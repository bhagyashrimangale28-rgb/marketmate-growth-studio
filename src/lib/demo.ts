/** Clearly-labelled Demo Mode sample responses, built from the user's inputs (no AI involved). */
type In = Record<string, unknown>;
const s = (v: unknown, f = "") => (typeof v === "string" && v.trim() ? v.trim() : f);
const n = (v: unknown) => (typeof v === "number" ? v : Number(v) || 0);

export function demoResponse(task: string, i: In): unknown {
  const product = s(i["product"], "our product");
  const biz = s(i["business"], "our store");
  switch (task) {
    case "content": {
      const tone = s(i["tone"], "Friendly");
      const platform = s(i["platform"], "Instagram");
      const tag = product.replace(/[^a-z0-9]/gi, "");
      return {
        headline: tone === "Professional" ? `${product}: Quality You Can Trust` : `Meet Your New Favourite: ${product}!`,
        caption: platform === "WhatsApp"
          ? `Hi! 👋 ${biz} has something special for you — ${product}. Reply "YES" to order or know more today!`
          : `✨ ${product} is here at ${biz}! Made with care for people who love the good stuff. Tag a friend who needs this! 💚`,
        description: `${product} from ${biz} — ${s(i["details"], "carefully made, great value and loved by our customers")}.`,
        hashtags: [`#${tag}`, "#ShopLocal", "#SmallBusiness", "#SupportLocal", `#${biz.replace(/[^a-z0-9]/gi, "")}`],
        cta: ["Order now via DM", "Visit us today", "Tap the link to know more"],
      };
    }
    case "campaign": {
      const budget = n(i["budget"]);
      const platform = s(i["platform"], "Instagram");
      return {
        name: `${product} Spotlight Week`,
        objective: `${s(i["objective"], "Increase sales")} for ${product} among ${s(i["audience"], "local customers")}.`,
        strategy: `Post short videos and customer stories on ${platform}, run a small targeted ad, and reward first-time buyers with a simple offer.`,
        activities: ["Launch post with an introductory offer", "3 short reels or videos per week", "Customer review sharing", "Limited-time discount in the final days"],
        budget: budget > 0
          ? [{ item: `${platform} ads`, percent: 50 }, { item: "Content creation", percent: 25 }, { item: "Offers & discounts", percent: 15 }, { item: "Reserve", percent: 10 }]
          : [{ item: "Organic content", percent: 70 }, { item: "Offers & discounts", percent: 30 }],
        duration: s(i["duration"], "2 weeks"),
        platforms: [platform, "WhatsApp"],
      };
    }
    case "offers": {
      const p = n(i["price"]) || 100;
      const r = (x: number) => Math.round(x);
      return { offers: [
        { title: "Flat 15% Off This Week", type: "Percentage discount", details: `₹${p} → ₹${r(p * 0.85)}`, message: `Enjoy 15% off ${product} this week only!` },
        { title: "Buy 1 Get 1 Free", type: "Buy One Get One", details: `2 for ₹${p} (save ₹${p})`, message: `Bring a friend! Buy one ${product}, get one free.` },
        { title: "Festival Special", type: "Festival promotion", details: `20% off: ₹${r(p * 0.8)}`, message: `Celebrate the festive season with ${product} at a special price!` },
        { title: "48-Hour Flash Deal", type: "Limited-time offer", details: `₹${r(p * 0.75)} for 48 hours`, message: `Hurry! ${product} at 25% off for the next 48 hours.` },
        { title: "Welcome Offer", type: "First-time customer", details: `₹${r(Math.min(p * 0.1, 100))} off first order`, message: `New here? Get a welcome discount on your first ${product}.` },
        { title: "Loyal Customer Combo", type: "Special customer / combo", details: `Buy 3 for ₹${r(p * 2.5)}`, message: `Thank you for being with us! Special combo price for regulars.` },
      ] };
    }
    case "segment":
      return { suggestions: [
        { title: "Speak their language", detail: `Use a ${s(i["segment"], "this group")}-friendly tone and visuals that match their lifestyle.` },
        { title: "Pick the right platform", detail: "Focus on the platform this group uses most and post when they are usually online." },
        { title: "Offer what they value", detail: "Match offers to their budget — combos for value seekers, premium bundles for quality seekers." },
        { title: "Build trust", detail: "Share real customer reviews and behind-the-scenes content." },
      ] };
    default:
      return { items: [
        { area: "Engagement", title: "Ask questions in your posts", explanation: "Posts that ask customers to reply or vote usually get more comments. Try polls and 'which one do you prefer?' posts." },
        { area: "Posting strategy", title: "Post consistently at peak times", explanation: "Post 3–4 times a week, around lunch and evening, when local customers are scrolling." },
        { area: "Audience", title: "Focus on your best-performing group", explanation: "Put more effort into the customer group that responded most to past campaigns." },
        { area: "Content", title: "Use short videos", explanation: "Short videos showing your product being made or used feel real and attract attention." },
        { area: "Budget", title: "Move money to what works", explanation: "Spend less on campaigns with low clicks, and more on the ones bringing in customers." },
        { area: "Future campaigns", title: "Plan around festivals", explanation: "Prepare festival campaigns 2 weeks early so customers see your offers before they shop." },
      ] };
  }
}
