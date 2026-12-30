import { oauthRedirect } from "@/lib/server/oauth-redirect";

export async function GET() {
  return oauthRedirect("github");
}
