//Lib imports
import { createAuthClient } from "@/lib/server/db";

//NextJS imports
import { type NextRequest, NextResponse } from "next/server";

import { badRequestErrorHandler, errorTemplate, serverErrorHandler } from "@/app/api/handlers";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if(typeof email !== "string" || typeof password !== "string" || !email || !password) {
      return badRequestErrorHandler();
    }

    const { data, error } = await createAuthClient().auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if(error) {
      const code = (error as { code?: string }).code;
      if(code === "email_not_confirmed") {
        return errorTemplate("Confirm your email before signing in", "Forbidden", 403);
      }
      // Same answer for unknown email and wrong password.
      return errorTemplate("Invalid email or password", "Unauthorized", 401);
    }

    if(!data.session) return errorTemplate("Invalid email or password", "Unauthorized", 401);

    return NextResponse.json({
      message: "Signed in",
      token: data.session.access_token,
      refresh_token: data.session.refresh_token
    });
  } catch(e: unknown) {
    return serverErrorHandler(e);
  }
}
