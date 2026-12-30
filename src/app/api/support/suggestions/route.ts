//Next imports
import { type NextRequest, NextResponse } from "next/server";

//Lib imports
import supabase from "@/lib/server/db";
import { isBot, parseSuggestion } from "@/lib/server/support";

//Responses imports
import * as Handlers from "@/app/api/handlers";

export async function POST(req: NextRequest) {
  try {
    //Gets the suggestion data
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return Handlers.errorTemplate("Send the suggestion as a JSON object.", "Bad Request", 400);
    }

    //Bots that fill the hidden field get a success response and nothing is saved
    if (isBot(body)) {
      return NextResponse.json({ message: "Suggestion submitted successfully" }, { status: 201 });
    }

    //Validates and normalizes the fields
    const parsed = parseSuggestion(body);
    if (!parsed.ok) return Handlers.errorTemplate(parsed.message, "Bad Request", 400);

    //Inserts the suggestion into the database
    const { error: insertError } = await supabase
    .from("suggestions")
    .insert([
      {
        ...parsed.data,
        status: "New", //Default status
      },
    ]);

    //Verifies if there's an error
    if (insertError) return Handlers.supabaseErrorHandler(insertError);

    //Returns success response
    return NextResponse.json({
      message: "Suggestion submitted successfully",
    }, {
      status: 201,
    });
  } catch (e: unknown) {
    //Error handler
    return Handlers.serverErrorHandler(e);
  }
}
