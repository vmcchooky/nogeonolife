import { NextResponse } from "next/server";
import { createSupabaseServerClient, isCloudConfigured } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

type AuthUser = {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
};

function stringMeta(user: AuthUser, ...keys: string[]) {
  for (const key of keys) {
    const value = user.user_metadata?.[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

function baseUsername(user: AuthUser) {
  const raw = (user.email?.split("@")[0] ?? "hoc_sinh").toLowerCase();
  const cleaned = raw.replace(/[^a-z0-9_]/g, "_").replace(/^_+|_+$/g, "").slice(0, 16);
  return cleaned.length >= 3 ? cleaned : `${cleaned || "hs"}_2026`.slice(0, 16);
}

/* OAuth accounts (Google) arrive without a profile row: the password
   flow creates one at register time, Google cannot. Provision it here
   on first sight — display name from the Google profile, a derived
   unique username as the in-app handle. */
async function provisionProfile(user: AuthUser) {
  const admin = createSupabaseAdminClient();
  if (!admin) return null;
  const displayName = (stringMeta(user, "full_name", "name") ?? user.email?.split("@")[0] ?? "Học sinh").slice(0, 32);
  const base = baseUsername(user);
  for (let attempt = 0; attempt < 6; attempt++) {
    const username = attempt === 0 ? base : `${base}_${Math.floor(1000 + Math.random() * 9000)}`;
    const { error } = await admin.from("profiles").insert({ id: user.id, username, display_name: displayName });
    if (!error) return { username, displayName };
    const { data: existing } = await admin.from("profiles").select("username, display_name, leaderboard_public").eq("id", user.id).maybeSingle();
    if (existing) return { username: existing.username as string, displayName: existing.display_name as string };
  }
  return null;
}

export async function GET() {
  if (!isCloudConfigured()) return NextResponse.json({ configured: false, profile: null });
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ configured: false, profile: null });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ configured: true, profile: null });
  /* Cột leaderboard_public đến từ migration riêng; nếu migration chưa
     chạy trên môi trường này thì đọc lại không có cột đó thay vì coi
     như chưa có hồ sơ. */
  let { data: profile } = await supabase.from("profiles").select("username, display_name, leaderboard_public").eq("id", user.id).maybeSingle();
  if (!profile) {
    const fallback = await supabase.from("profiles").select("username, display_name").eq("id", user.id).maybeSingle();
    profile = fallback.data ? { ...fallback.data, leaderboard_public: false } : null;
  }
  const resolved = profile
    ? { username: profile.username as string, displayName: profile.display_name as string, leaderboardPublic: Boolean(profile.leaderboard_public) }
    : await provisionProfile(user as AuthUser);
  if (!resolved) return NextResponse.json({ configured: true, profile: null });
  const avatarUrl = stringMeta(user as AuthUser, "avatar_url", "picture") ?? undefined;
  return NextResponse.json({ configured: true, profile: { ...resolved, avatarUrl } });
}
