import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { runAI } from "./ai.server";

export const generateAI = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({
      task: z.enum(["content", "campaign", "offers", "segment", "recommendations"]),
      input: z.record(z.string(), z.unknown()),
    }).parse(d),
  )
  .handler(async ({ data }) => runAI(data.task, data.input));
