//Lib imports
import supabase, { createAuthClient } from "@/lib/server/db";

import { serverErrorHandler, badRequestErrorHandler, errorTemplate } from "@/app/api/handlers";
import { appUrl } from "@/lib/server/oauth-redirect";

//NextJS imports
import { type NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { email, password, name } = await req.json();

    if(typeof email !== "string" || typeof password !== "string" || typeof name !== "string" || !email || !password || !name.trim()) {
      return badRequestErrorHandler();
    }

    if(password.length < 8) {
      return errorTemplate("Password must be at least 8 characters", "Bad Request", 400);
    }

    const { data, error } = await createAuthClient().auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          display_name: name.trim(),
        },
        emailRedirectTo: `${appUrl(req)}/oauth/callback`,
      }
    });

    if(error) {
      const status = (error as { status?: number }).status;
      return errorTemplate(
        error.message || "Could not create the account",
        "Bad Request",
        status && status >= 400 && status < 500 ? status : 400
      );
    }

    //Creates the profile row for the new user
    if(data.user) {
      const { error: profileError } = await supabase
      .from("profiles")
      .insert({
        id: data.user.id,
        email: email.trim(),
        display_name: name.trim(),
        to_do_list: []
      });

      //Profile creation must not block signup
      //The /api/users/me route creates it lazily if missing
      if(profileError) console.error("Profile insert failed:", profileError.message);
    }

    // With email confirmation on, Supabase returns no session until the
    // user clicks the link in the email.
    return NextResponse.json({
      message: data.session ? "Signed up successfully" : "Check your email to confirm your account",
      needs_confirmation: !data.session,
      token: data.session?.access_token,
      refresh_token: data.session?.refresh_token
    }, {
      status: 201
    });
  } catch(e: unknown) {
    return serverErrorHandler(e);
  }
}