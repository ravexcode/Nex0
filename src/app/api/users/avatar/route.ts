import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import supabase from "@/lib/server/db";
import { hasProPlan } from "@/lib/server/plan";
import {
  badRequestErrorHandler,
  serverErrorHandler,
  supabaseErrorHandler,
  unauthorizedErrorHandler,
} from "@/app/api/handlers";

const ALLOWED = new Set(["image/png", "image/jpeg", "image/webp"]);

export async function POST(req: NextRequest) {
  try {
    const token = (await headers()).get("Authorization");
    if (!token) return unauthorizedErrorHandler("Authorization token not inserted");

    const { data: { user }, error: getUserError } = await supabase.auth.getUser(token);
    if (getUserError || !user) return unauthorizedErrorHandler("User not found");

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, plan, display_name")
      .eq("id", user.id)
      .maybeSingle();

    const { data: payments } = await supabase
      .from("payments")
      .select("*")
      .eq("user_id", user.id);
    const lastPayment = Array.isArray(payments) ? payments[payments.length - 1] : null;
    let plan = profile?.plan ?? "free";
    if (lastPayment?.paid_at && lastPayment?.plan) {
      const expires = new Date(lastPayment.paid_at);
      expires.setDate(expires.getDate() + 30);
      if (new Date() <= expires) plan = String(lastPayment.plan).replaceAll('"', "");
    }

    if (!hasProPlan(plan)) {
      return unauthorizedErrorHandler("Custom profile pictures need a Pro or Enterprise plan");
    }

    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return badRequestErrorHandler();
    if (!ALLOWED.has(file.type)) return badRequestErrorHandler();
    if (file.size > 1_000_000) return badRequestErrorHandler();

    const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const bytes = Buffer.from(await file.arrayBuffer());
    const uploadDir = path.join(process.cwd(), ".data", "uploads");
    mkdirSync(uploadDir, { recursive: true });
    writeFileSync(path.join(uploadDir, `${user.id}.${extension}`), bytes);

    const avatar_url = `/uploads/${user.id}`;
    const { error } = await supabase
      .from("profiles")
      .update({ avatar_url })
      .eq("id", user.id);

    if (error) return supabaseErrorHandler(error);

    return NextResponse.json({ message: "Profile picture updated", avatar_url });
  } catch (error) {
    return serverErrorHandler(error);
  }
}
