//We use Supabase for SQL DataBase
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createLocalClient, localStoreEnabled } from "@/lib/server/local-db";

// The server must use the secret (service_role) key: queries here run
// without a user session, so a public key hits RLS and reads/writes fail.
function warnIfPublicKey(key: string) {
  let role: string | undefined;
  if (key.startsWith("sb_publishable_")) role = "publishable";
  else if (key.split(".").length === 3) {
    try {
      role = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString("utf8")).role;
    } catch {
      role = undefined;
    }
  }
  if (role === "anon" || role === "publishable") {
    console.error(
      `[db] SUPABASE_KEY is the ${role} key. Server queries are blocked by RLS. ` +
      "Set SUPABASE_KEY to the secret / service_role key (Supabase > Project Settings > API Keys)."
    );
  }
}

//Function that checks if we have URL and ANON KEY
function getSupabaseData() {
  //If we have Supabase URL and ANON KEY we return success
  if(process.env.SUPABASE_URL && process.env.SUPABASE_KEY) {
    warnIfPublicKey(process.env.SUPABASE_KEY);
    return {
      "url": process.env.SUPABASE_URL,
      "key": process.env.SUPABASE_KEY
    };
  }

  //Else we return error
  throw new Error("Supabase URL or ANON Key not found");
}

// The shared client never holds a user session: auth state is not persisted
// or refreshed, so every query runs with the server key, never with the JWT
// of whoever signed in last.
const serverAuthOptions = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
};

// Local JSON store keeps the app usable when Supabase is only a placeholder.
const supabase = (
  localStoreEnabled()
    ? createLocalClient()
    : createClient(
      getSupabaseData().url,
      getSupabaseData().key,
      serverAuthOptions
    )
) as unknown as SupabaseClient;

/**
 * A fresh client for sign-in, sign-up, OAuth and token refresh. Those calls
 * store a session on the client they run on, so they must never run on the
 * shared client above. One per request.
 */
export function createAuthClient() {
  return (
    localStoreEnabled()
      ? createLocalClient()
      : createClient(getSupabaseData().url, getSupabaseData().key, serverAuthOptions)
  ) as unknown as SupabaseClient;
}

//Exports the supabase client
export default supabase
