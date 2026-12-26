import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";

// Used by the dashboard only: it knows who is logged in.
// The database still checks every request, so it only gives data to admins.
export async function createAdminClient() {
  // The dashboard is always live: nothing here is prepared in advance
  await connection();
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Pages can't save cookies. src/proxy.ts already does it for them.
          }
        },
      },
    },
  );
}
