import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import supabase from "@/lib/server/db";
import { OPENROUTER_MODELS } from "@/utils/openrouter-models";
import { checkAiAllowance, recordAiUsage } from "@/lib/server/ai-usage";
import { runUserProviderChat } from "@/lib/server/user-ai";
import {
  buildProjectSpecMessages,
  extractProjectSpec,
} from "@/utils/ai-project-spec";

import {
  serverErrorHandler,
  unauthorizedErrorHandler,
  badRequestErrorHandler,
} from "@/app/api/handlers";

const OPENROUTER_CHAT_URL = "https://openrouter.ai/api/v1/chat/completions";

/**
 * Generates a project spec with AI. Returns the validated spec only.
 * No DB write happens here — saving goes through /api/ai/build-project/commit.
 */
export async function POST(req: NextRequest) {
  try {
    const token = (await headers()).get("Authorization");
    if (!token) return unauthorizedErrorHandler("Authorization token not inserted");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError) return unauthorizedErrorHandler(authError.message);
    if (!user) return unauthorizedErrorHandler("User not found");

    const { provider, model, messages } = await req.json();
    if (!provider || !model || !Array.isArray(messages) || messages.length === 0) {
      return badRequestErrorHandler();
    }

    const promptedMessages = buildProjectSpecMessages(messages);

    let content: string | null = null;

    if (provider === "openrouter") {
      // Built-in provider: app key lives server-side
      if (!OPENROUTER_MODELS.includes(model)) {
        return NextResponse.json({ message: "Model not available" }, { status: 400 });
      }

      // Plan gate: paid plan, model included in it, AI budget left this period
      const allowance = await checkAiAllowance(user.id, model);
      if (!allowance.ok) {
        return NextResponse.json({ message: allowance.message }, { status: allowance.status });
      }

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
        // usage.cost is metered against the plan's AI budget
        body: JSON.stringify({ model, messages: promptedMessages, usage: { include: true } }),
      });

      const data = await res.json();
      if (res.ok) await recordAiUsage(user.id, model, data?.usage);

      if (!res.ok) {
        const message = data?.error?.message ?? "OpenRouter request failed";
        return NextResponse.json({ message }, { status: res.status });
      }

      content = data?.choices?.[0]?.message?.content ?? null;
    } else {
      // User-connected provider: key decrypted on the server only
      // The build prompt asks for JSON only; the chat system prompt would compete with it
      const result = await runUserProviderChat(user.id, provider, model, promptedMessages, { system: false });
      if (!result.ok) {
        return NextResponse.json({ message: result.message }, { status: result.status });
      }
      content = result.content;
    }

    if (!content) {
      return NextResponse.json({ message: "Empty AI response" }, { status: 502 });
    }

    const spec = extractProjectSpec(content);
    if (!spec) {
      return NextResponse.json(
        { message: "AI did not return a valid project spec" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { message: "Project spec generated", spec },
      { status: 200 }
    );
  } catch (error) {
    return serverErrorHandler(error);
  }
}
