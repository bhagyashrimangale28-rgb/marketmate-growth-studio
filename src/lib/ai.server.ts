import { streamChatCompletion, GatewayError } from "@lovable.dev/ai-gateway";

const SHAPES: Record<string, string> = {
  content: '{"headline": string, "caption": string, "description": string, "hashtags": string[], "cta": string[]}',
  campaign: '{"name": string, "objective": string, "strategy": string, "activities": string[], "budget": [{"item": string, "percent": number}], "duration": string, "platforms": string[]}  (budget percents must sum to 100)',
  offers: '{"offers": [{"title": string, "type": string, "details": string, "message": string}]}  (5 to 6 offers, include percentage discount, BOGO, festival, limited-time, first-time customer, combo/special)',
  segment: '{"suggestions": [{"title": string, "detail": string}]}  (4 to 5 suggestions)',
  recommendations: '{"items": [{"area": string, "title": string, "explanation": string}]}  (6 items, areas: Engagement, Posting strategy, Audience, Content, Budget, Future campaigns)',
};

export async function runAI(task: string, input: Record<string, unknown>) {
  const shape = SHAPES[task];
  if (!shape) return { ok: false as const, error: "Unknown request." };
  const system =
    "You are MarketMate AI, a friendly marketing expert for small businesses (shops, cafés, restaurants, home businesses). " +
    "Write in simple, clear English. Never invent real statistics. Respond with ONLY valid JSON, no markdown fences, matching: " + shape;
  try {
    const stream = await streamChatCompletion({
      model: "google/gemini-3.8-flash",
      messages: [
        { role: "system", content: system },
        { role: "user", content: `Task: ${task}\nDetails:\n${JSON.stringify(input, null, 2)}` },
      ],
    });
    let text = "";
    for await (const ev of stream) text += ev.choices?.[0]?.delta?.content ?? "";
    const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    const data: unknown = JSON.parse(cleaned.slice(start, end + 1));
    return { ok: true as const, data: JSON.stringify(data) };
  } catch (e) {
    console.error("AI error", e);
    if (e instanceof GatewayError) {
      if (e.code === "payment_required" || e.httpStatus === 402) return { ok: false as const, error: "AI credits have run out. Switch on Demo Mode to keep going." };
      if (e.httpStatus === 429) return { ok: false as const, error: "The AI is busy right now. Please wait a moment and try again." };
    }
    return { ok: false as const, error: "The AI couldn't create a response this time. Please try again, or use Demo Mode." };
  }
}
