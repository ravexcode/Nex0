import {
  NextRequest,
  NextResponse
} from "next/server";
import { headers } from "next/headers";

import {
  badRequestErrorHandler,
  serverErrorHandler,
  supabaseErrorHandler,
  unauthorizedErrorHandler
} from "@api/handlers";
import supabase from "@/lib/server/db";
import { Encrypt } from "@/lib/server/crypto";

export async function PUT(req: NextRequest) {
  try {
    const { name, avatar_url } = await req.json();
    const token = (await headers()).get("Authorization");

    if(!name || typeof name !== "string" || !name.trim()) return badRequestErrorHandler();
    if(!token) return unauthorizedErrorHandler("Authorization key not inserted");

    const { data: auth, error: getUserError } = await supabase.auth.getUser(token);

    if(getUserError || !auth.user) return unauthorizedErrorHandler(getUserError?.message ?? "User not found");

    const updates: { display_name: string; avatar_url?: string } = {
      display_name: name.trim(),
    };
    if (typeof avatar_url === "string" && avatar_url) updates.avatar_url = avatar_url;

    const { error: updateProfileError } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", auth.user.id);

    if(updateProfileError) return supabaseErrorHandler(updateProfileError);

    return NextResponse.json({
      message: "Profile updated successfully"
    });
  } catch(e) {
    return serverErrorHandler(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { ai } = await req.json();
    const token = (await headers()).get("Authorization");

    if(!token) return unauthorizedErrorHandler("Authorization key not inserted");
    if(!ai || !Array.isArray(ai)) return badRequestErrorHandler();

    const { data: auth, error: getUserError } = await supabase.auth.getUser(token);

    if(getUserError) return unauthorizedErrorHandler(getUserError.message);

    if(!auth.user) return unauthorizedErrorHandler("User not found");

    // The browser never holds stored keys (they come back empty or masked).
    // An empty or masked key keeps the stored encrypted key for that provider;
    // a new key is encrypted once.
    const { data: current } = await supabase
    .from("profiles")
    .select("ai")
    .eq("id", auth.user.id)
    .maybeSingle();

    const stored = new Map<string, string>(
      (Array.isArray(current?.ai) ? current.ai : [])
      .map((p: { name: string; api_key?: string }) => [p.name, p.api_key ?? ""])
    );

    const isMasked = (key: unknown) => typeof key !== "string" || key === "" || /^•+$/.test(key);

    const encrypted = ai.map((p: { name: string; api_key?: string; models: string[]; url?: string }) => ({
      name: p.name,
      api_key: isMasked(p.api_key) ? (stored.get(p.name) ?? "") : Encrypt(p.api_key as string),
      models: p.models,
      url: p.url || "",
    }));

    const { error: updateError } = await supabase
    .from("profiles")
    .update({ ai: encrypted })
    .eq("id", auth.user.id);

    if(updateError) return supabaseErrorHandler(updateError);

    return NextResponse.json({
      message: "AI providers updated successfully"
    });
  } catch(e) {
    return serverErrorHandler(e);
  }
}