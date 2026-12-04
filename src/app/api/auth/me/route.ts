import { NextResponse } from "next/server";
import { createSupabaseServerClient, isCloudConfigured } from "@/lib/supabase/server";

export async function GET() {
  if (!isCloudConfigured()) return NextResponse.json({ configured: false, profile: null });
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ configured: false, profile: null });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ configured: true, profile: null });
  const { data: profile } = await supabase.from("profiles").select("username, display_name").eq("id", user.id).maybeSingle();
  return NextResponse.json({ configured: true, profile: profile ? { username: profile.username, displayName: profile.display_name } : null });
}

