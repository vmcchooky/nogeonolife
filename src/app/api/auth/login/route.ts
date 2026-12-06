import { NextResponse } from "next/server";
import { internalAuthEmail, parseCredentials } from "@/lib/auth-input";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { createSupabaseServerClient, isCloudConfigured } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isCloudConfigured()) return NextResponse.json({ error: "Tài khoản trực tuyến chưa được cấu hình." }, { status: 503 });
  /* Tối đa 10 lần đăng nhập mỗi 15 phút từ một IP — chặn dò mật khẩu. */
  if (!(await allowRequest("login", clientIp(request), 10, "15 m"))) {
    return NextResponse.json({ error: "Bạn thử đăng nhập quá nhiều lần. Hãy đợi ít phút rồi thử lại." }, { status: 429 });
  }
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Tên tài khoản hoặc mật khẩu chưa đúng." }, { status: 400 }); }
  const credentials = parseCredentials(body);
  if (!credentials) return NextResponse.json({ error: "Tên tài khoản hoặc mật khẩu chưa đúng." }, { status: 400 });
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Tài khoản trực tuyến chưa được cấu hình." }, { status: 503 });
  const { data, error } = await supabase.auth.signInWithPassword({ email: internalAuthEmail(credentials.username), password: credentials.password });
  if (error || !data.user) return NextResponse.json({ error: "Tên tài khoản hoặc mật khẩu chưa đúng." }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("username, display_name").eq("id", data.user.id).maybeSingle();
  return NextResponse.json({ profile: profile ? { username: profile.username, displayName: profile.display_name } : null });
}

