import { NextResponse } from "next/server";
import { allowRequest } from "@/lib/rate-limit";
import { createSupabaseServerClient, isCloudConfigured } from "@/lib/supabase/server";
import { emptyProgress, getStudyStats, mergeProgress, normalizeProgress } from "@/lib/progress";
import type { StudentProgress } from "@/lib/types";

function validProgress(value: unknown): value is StudentProgress {
  if (!value || typeof value !== "object") return false;
  const p = value as Partial<StudentProgress>;
  return p.version === 1
    && Array.isArray(p.completedLessons)
    && Array.isArray(p.attempts)
    && Array.isArray(p.studyDays)
    && p.notes !== null && typeof p.notes === "object"
    && p.highlights !== null && typeof p.highlights === "object"
    && p.achievementUnlocks !== null && typeof p.achievementUnlocks === "object"
    && JSON.stringify(value).length <= 300_000;
}

export async function GET() {
  if (!isCloudConfigured()) return NextResponse.json({ configured: false, progress: null });
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ configured: false, progress: null });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ configured: true, progress: null }, { status: 401 });
  const { data, error } = await supabase.from("student_progress").select("payload").eq("user_id", user.id).maybeSingle();
  if (error) return NextResponse.json({ error: "Chưa tải được tiến độ." }, { status: 503 });
  return NextResponse.json({ configured: true, progress: data?.payload ?? emptyProgress() });
}

export async function PUT(request: Request) {
  if (!isCloudConfigured()) return NextResponse.json({ configured: false }, { status: 503 });
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Tài khoản trực tuyến chưa được cấu hình." }, { status: 503 });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Hãy đăng nhập để đồng bộ tiến độ." }, { status: 401 });
  /* Tối đa 60 lần đồng bộ mỗi phút cho một tài khoản — app thật debounce
     700 ms nên không bao giờ chạm ngưỡng này; chỉ bot mới chạm. */
  if (!(await allowRequest("progress", user.id, 60, "1 m"))) {
    return NextResponse.json({ error: "Đồng bộ quá nhanh. Hãy thử lại sau giây lát." }, { status: 429 });
  }
  let body: { progress?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Dữ liệu tiến độ chưa hợp lệ." }, { status: 400 }); }
  if (!validProgress(body.progress)) return NextResponse.json({ error: "Dữ liệu tiến độ chưa hợp lệ." }, { status: 400 });
  /* XP tính sẵn ở máy chủ và lưu thành cột riêng cho bảng xếp hạng.
     Nếu migration cột xp chưa chạy, lưu như cũ thay vì làm hỏng đồng bộ. */
  /* Gộp với bản đang lưu thay vì ghi đè: một máy có tiến độ ít hơn
     (mới đăng nhập, chưa kịp tải bản đám mây) không được xóa công sức
     đã đồng bộ từ máy khác. */
  const { data: existing } = await supabase
    .from("student_progress").select("payload").eq("user_id", user.id).maybeSingle();
  const normalized = mergeProgress(
    normalizeProgress(body.progress),
    normalizeProgress(existing?.payload),
  );
  const stats = getStudyStats(normalized);
  const row = { user_id: user.id, payload: normalized, updated_at: new Date().toISOString() };
  let { error } = await supabase.from("student_progress").upsert({
    ...row,
    xp: stats.xp,
    lessons_done: normalized.completedLessons.length,
    questions_done: stats.total,
    correct_done: stats.correct,
    regions_done: stats.completedRegions,
  }, { onConflict: "user_id" });
  if (error) {
    ({ error } = await supabase.from("student_progress").upsert(row, { onConflict: "user_id" }));
  }
  if (error) return NextResponse.json({ error: "Chưa lưu được tiến độ." }, { status: 503 });
  return NextResponse.json({ ok: true, progress: normalized });
}

