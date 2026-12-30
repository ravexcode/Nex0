import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { validateProviderController, listProvidersController } from "@/controllers/ai.provider.controller";
import supabase from "@/lib/server/db";
import { checkOutboundUrl } from "@/lib/server/safe-url";

export async function GET() {
  try {
    const response = await listProvidersController();
    
    return NextResponse.json(
      { providers: response.providers },
      { status: response.status }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to list providers" },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    const headers_list = await headers();
    const token = headers_list.get("Authorization");
    const provider_api_key = headers_list.get("provider-api-key");
    const provider_name = headers_list.get("provider");
    const custom_url = headers_list.get("custom-url");

    if (!token) {
      return NextResponse.json(
        { message: "Authorization token not inserted" },
        { status: 401 }
      );
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!provider_name) {
      return NextResponse.json(
        { message: "Provider name required" },
        { status: 400 }
      );
    }

    const name = provider_name.toLowerCase();
    const usesCustomUrl = name === "ollama" || name === "other";

    //Only Ollama and OpenAI-compatible servers may skip the key
    if (!provider_api_key && !usesCustomUrl) {
      return NextResponse.json(
        { message: "Provider API key required" },
        { status: 400 }
      );
    }
    const customUrl = usesCustomUrl ? custom_url || undefined : undefined;

    if (customUrl) {
      const check = await checkOutboundUrl(customUrl);
      if (!check.ok) {
        return NextResponse.json({ message: check.message }, { status: 400 });
      }
    }

    const response = await validateProviderController(provider_name, provider_api_key ?? "", customUrl);

    return NextResponse.json(response, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Provider validation error" },
      { status: 500 }
    );
  }
}