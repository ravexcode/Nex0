import { oauthRedirect } from "@/lib/server/oauth-redirect";

export async function GET(req: Request) {
  return oauthRedirect(req, "google");
}
