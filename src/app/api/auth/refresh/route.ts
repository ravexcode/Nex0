//Lib imports
import { createAuthClient } from "@/lib/server/db";

//NextJS imports
import { type NextRequest, NextResponse } from "next/server";

import { badRequestErrorHandler, errorTemplate, serverErrorHandler } from "@/app/api/handlers";

// Exchanges a refresh token for a new access token. Access tokens last about
// an hour; the browser calls this when an API request returns 401.
export async function POST(req: NextRequest) {
  try {
    const { refresh_token } = await req.json();
    if(typeof refresh_token !== "string" || !refresh_token) return badRequestErrorHandler();

    const { data, error } = await createAuthClient().auth.refreshSession({ refresh_token });
    if(error || !data.session) return errorTemplate("Session expired", "Unauthorized", 401);

    return NextResponse.json({
      message: "Session refreshed",
      token: data.session.access_token,
      refresh_token: data.session.refresh_token
    });
  } catch(e: unknown) {
    return serverErrorHandler(e);
  }
}
