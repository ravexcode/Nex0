import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import supabase from "@/lib/server/db";
import { OPENROUTER_MODELS } from "@/utils/openrouter-models";
import { checkAiAllowance, recordAiUsage } from "@/lib/server/ai-usage";
import { getChatSystemPrompt } from "@/lib/server/chat-context";

import {
  serverErrorHandler,
  unauthorizedErrorHandler,
  badRequestErrorHandler,
} from "@/app/api/handlers";

const OPENROUTER_CHAT_URL = "https://openrouter.ai/api/v1/chat/completions";

export async function POST(req: NextRequest) {
  try {
    // Auth
    const token = (await headers()).get("Authorization");
    if (!token) return unauthorizedErrorHandler("Authorization token not inserted");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError) return unauthorizedErrorHandler(authError.message);
    if (!user) return unauthorizedErrorHandler("User not found");

    // Body
    const { model, messages } = await req.json();
    if (!model || !messages || !Array.isArray(messages)) {
      return badRequestErrorHandler();
    }

    // Allowlist gate — only curated models
    if (!OPENROUTER_MODELS.includes(model)) {
      return NextResponse.json({ message: "Model not available" }, { status: 400 });
    }

    // Plan gate: paid plan, model included in it, AI budget left this period
    const allowance = await checkAiAllowance(user.id, model);
    if (!allowance.ok) {
      return NextResponse.json({ message: allowance.message }, { status: allowance.status });
    }

    // App key, never exposed to client
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return serverErrorHandler(new Error("OPENROUTER_API_KEY not configured"));
    }

    const res = await fetch(OPENROUTER_CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        // Tells the model it runs inside Ravexzero and who it is helping
        messages: [{ role: "system", content: await getChatSystemPrompt(user.id) }, ...messages],
        // Returns usage.cost, which is metered against the plan's AI budget
        usage: { include: true },
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      const message =
        data?.error?.message ?? "OpenRouter request failed";
      return NextResponse.json({ message }, { status: res.status });
    }

    await recordAiUsage(user.id, model, data?.usage);

    const content = data?.choices?.[0]?.message?.content ?? null;

    if (!content) {
      return NextResponse.json({ message: "Empty AI response" }, { status: 502 });
    }

    return NextResponse.json({ content }, { status: 200 });
  } catch (error) {
    return serverErrorHandler(error);
  }
}
