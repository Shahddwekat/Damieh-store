import { createBrowserClient } from "@supabase/ssr";

// Used in the dashboard to send photos straight from the browser to storage
export function createUploadClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
