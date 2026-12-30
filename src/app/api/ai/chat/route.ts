import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import supabase from "@/lib/server/db";
import { runUserProviderChat } from "@/lib/server/user-ai";

import {
  serverErrorHandler,
  unauthorizedErrorHandler,
  badRequestErrorHandler,
} from "@/app/api/handlers";

/**
 * Chat with one of the user's own AI providers. The stored API key is
 * decrypted and used on the server, so it never reaches the browser.
 */
export async function POST(req: NextRequest) {
  try {
    const token = (await headers()).get("Authorization");
    if (!token) return unauthorizedErrorHandler("Authorization token not inserted");

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError) return unauthorizedErrorHandler(authError.message);
    if (!user) return unauthorizedErrorHandler("User not found");

    const { provider, model, messages } = await req.json();
    if (
      typeof provider !== "string" ||
      typeof model !== "string" ||
      !Array.isArray(messages) ||
      messages.length === 0
    ) {
      return badRequestErrorHandler();
    }

    const result = await runUserProviderChat(user.id, provider, model, messages);
    if (!result.ok) {
      return NextResponse.json({ message: result.message }, { status: result.status });
    }

    return NextResponse.json({ message: "Chat completed", content: result.content });
  } catch (error) {
    return serverErrorHandler(error);
  }
}
