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

// Local JSON store keeps the app usable when Supabase is only a placeholder.
const supabase = (
  localStoreEnabled()
    ? createLocalClient()
    : createClient(
      getSupabaseData().url,
      getSupabaseData().key
    )
) as unknown as SupabaseClient;

//Exports the supabase client
export default supabase
