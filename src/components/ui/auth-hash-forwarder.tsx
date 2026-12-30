"use client";

import { useEffect } from "react";

// If Supabase sends the user back to a page other than /oauth/callback
// (for example the Site URL when the callback is not an allowed redirect),
// the tokens arrive in the hash of that page. Forward them to the callback
// so the session is saved, and keep them out of the current page's history.
export default function AuthHashForwarder() {
  useEffect(() => {
    if (window.location.pathname === "/oauth/callback") return;
    const hash = window.location.hash;
    if (!/[#&](access_token|error_description)=/.test(hash)) return;
    window.location.replace(`/oauth/callback${hash}`);
  }, []);

  return null;
}
