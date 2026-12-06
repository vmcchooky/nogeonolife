import "server-only";
import { createClient } from "@supabase/supabase-js";

export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  /* Tên biến mới của Supabase là SUPABASE_SECRET_KEY (khóa sb_secret_);
     tên cũ SUPABASE_SERVICE_ROLE_KEY vẫn được chấp nhận. */
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

