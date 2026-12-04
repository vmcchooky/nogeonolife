import { NextResponse } from "next/server";
import { internalAuthEmail, parseCredentials } from "@/lib/auth-input";
import { isCloudConfigured, createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  if (!isCloudConfigured()) return NextResponse.json({ error: "Tài khoản trực tuyến chưa được cấu hình." }, { status: 503 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Dữ liệu gửi lên chưa hợp lệ." }, { status: 400 }); }
  const credentials = parseCredentials(body);
  if (!credentials) return NextResponse.json({ error: "Tên tài khoản cần 3–20 ký tự chữ Latin, số hoặc _; mật khẩu cần 8–72 ký tự." }, { status: 400 });

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "Tài khoản trực tuyến chưa được cấu hình." }, { status: 503 });
  const email = internalAuthEmail(credentials.username);
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: credentials.password,
    email_confirm: true,
    user_metadata: { username: credentials.username },
  });
  if (error || !data.user) {
    return NextResponse.json({ error: "Không thể tạo tài khoản này. Hãy thử tên đăng nhập khác." }, { status: 409 });
  }

  const { error: profileError } = await admin.from("profiles").insert({
    id: data.user.id,
    username: credentials.username,
    display_name: credentials.displayName,
  });
  if (profileError) {
    await admin.auth.admin.deleteUser(data.user.id);
    return NextResponse.json({ error: "Không thể lưu hồ sơ. Hãy thử lại." }, { status: 409 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Không thể mở phiên đăng nhập." }, { status: 503 });
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password: credentials.password });
  if (signInError) return NextResponse.json({ error: "Tài khoản đã tạo nhưng chưa thể đăng nhập. Hãy thử đăng nhập lại." }, { status: 500 });
  return NextResponse.json({ profile: { username: credentials.username, displayName: credentials.displayName } }, { status: 201 });
}

