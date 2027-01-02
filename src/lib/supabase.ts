import { createClient } from "@supabase/supabase-js";

// Both values are safe to be public: the database rules decide who sees what
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error(
    "Missing Supabase settings: add them to .env.local, then restart npm run dev",
  );
}

// Each one starts logged out, and forgets its login when the action ends
export function createPublicClient() {
  return createClient(url!, key!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Shared by every visitor, so nobody may ever log in with this one
export const supabase = createPublicClient();
