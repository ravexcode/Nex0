//We use Supabase for SQL DataBase
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createLocalClient, localStoreEnabled } from "@/lib/server/local-db";

//Function that checks if we have URL and ANON KEY
function getSupabaseData() {
  //If we have Supabase URL and ANON KEY we return success
  if(process.env.SUPABASE_URL && process.env.SUPABASE_KEY) {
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
