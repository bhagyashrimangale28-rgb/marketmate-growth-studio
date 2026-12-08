import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { generateAI } from "./ai.functions";
import { demoResponse } from "./demo";

type Task = "content" | "campaign" | "offers" | "segment" | "recommendations";

/** Calls Gemini through the server, or returns labelled sample output in Demo Mode. */
export function useAI<T>(task: Task, demoMode: boolean) {
  const call = useServerFn(generateAI);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<T | null>(null);
  const [source, setSource] = useState<"ai" | "demo" | null>(null);

  async function run(input: Record<string, unknown>) {
    setLoading(true);
    setError(null);
    try {
      if (demoMode) {
        await new Promise((r) => setTimeout(r, 700));
        setResult(demoResponse(task, input) as T);
        setSource("demo");
        return;
      }
      const res = await call({ data: { task, input } });
      if (res.ok) {
        setResult(JSON.parse(res.data) as T);
        setSource("ai");
      } else setError(res.error);
    } catch {
      setError("Something went wrong while contacting the AI. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }
  return { run, loading, error, result, source, setResult };
}
