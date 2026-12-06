import { createBrowserClient } from "@supabase/ssr";

/* Browser-side Supabase client, used for the OAuth redirect dance.
   Returns null when the cloud layer is not configured, so the app can
   keep running purely on-device. */
export function createSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createBrowserClient(url, key);
}

export async function signInWithGoogle() {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) throw new Error("Tài khoản trực tuyến chưa được cấu hình.");
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}/auth/callback` },
  });
  if (error) throw new Error("Chưa thể mở đăng nhập Google lúc này.");
}
