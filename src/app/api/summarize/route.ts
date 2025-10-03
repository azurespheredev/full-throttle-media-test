import { NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";
import { env } from "@/lib/env";
import { chunkText } from "@/lib/chunk";
import { buildPrompt, type Style } from "@/lib/prompt";
import { prisma } from "@/lib/prisma";
import { limit } from "@/lib/rateLimit";
import { SummaryStyle } from "@prisma/client";

export const runtime = "nodejs";

const Body = z.object({
  text: z.string().min(1, "Text is required").max(200_000),
  style: z.enum(["concise", "detailed", "bullets"]).default("concise"),
});

export async function POST(req: Request) {
  // Rate limiting: per-IP throttle to 20 requests per 15 minutes
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const rl = limit(`summarize:${ip}`);
  if (!rl.success) {
    return NextResponse.json(
      { error: "Too many requests", retryAfter: rl.resetSeconds },
      { status: 429 }
    );
  }

  const json = await req.json();
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const { text, style } = parsed.data;

  const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  const model = env.OPENAI_MODEL;

  // Split long text into chunks, make sure it fits within the model's context window
  const chunks = chunkText(text, 8000);
  const partials: string[] = [];

  for (let i = 0; i < chunks.length; i++) {
    const input = buildPrompt(style as Style, chunks[i]);
    const resp = await openai.responses.create({ model, input });
    partials.push(resp.output_text ?? "");
  }

  // If multiple chunks, combine the partial summaries into one final summary
  let finalSummary = partials.join("\n\n");
  if (partials.length > 1) {
    const combine = await openai.responses.create({
      model,
      input: `Combine the part summaries below into a single ${style} overall summary that avoids repetition and preserves key facts.\n\n${partials
        .map((p, i) => `Part ${i + 1}:\n${p}`)
        .join("\n\n")}`,
    });
    finalSummary = combine.output_text ?? finalSummary;
  }

  const saved = await prisma.summary.create({
    data: {
      text,
      summary: finalSummary,
      style: style.toUpperCase() as SummaryStyle,
      model,
    },
  });

  return NextResponse.json(saved, { status: 201 });
}
