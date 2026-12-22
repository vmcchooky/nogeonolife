import { NextResponse } from "next/server";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient, isCloudConfigured } from "@/lib/supabase/server";
import { getStudyStats, normalizeProgress } from "@/lib/progress";

/* Bảng xếp hạng XP: mọi tài khoản đều có mặt. Ai tự bật
   leaderboard_public thì hiện tên thật; chưa bật thì hiện tên ẩn danh
   cố định suy ra từ mã tài khoản (không lộ mã, không đổi theo lần tải
   để học sinh nhận ra dòng của mình). XP tính lại ở máy chủ từ payload
   tiến độ bằng đúng công thức của app, không tin số client gửi lên. */

type Entry = { id: string; displayName: string; xp: number; levelTitle: string; isAnonymous: boolean };

const ANONYMOUS_NAMES = [
  "Cú đêm", "Sói xám", "Đại bàng", "Cá voi", "Gấu trúc", "Hổ mang",
  "Chim cánh cụt", "Rùa biển", "Báo đốm", "Hươu cao cổ", "Voi rừng",
  "Khỉ vàng", "Cá mập", "Chim hải âu", "Gấu trắng", "Lạc đà",
  "Sư tử biển", "Chồn sương", "Hạc giấy", "Ong thợ", "Bướm đêm",
  "Cá heo", "Ngựa vằn", "Tê giác",
];

/* Băm đơn giản, ổn định: cùng tài khoản luôn ra cùng tên ẩn danh. */
function anonymousName(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  const name = ANONYMOUS_NAMES[hash % ANONYMOUS_NAMES.length];
  const number = String((hash >>> 8) % 90 + 10);
  return `${name} ${number}`;
}

function xpOf(payload: unknown) {
  const stats = getStudyStats(normalizeProgress(payload));
  return { xp: stats.xp, levelTitle: stats.levelTitle };
}

export async function GET(request: Request) {
  if (!isCloudConfigured()) return NextResponse.json({ configured: false, top: [], me: null });
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ configured: false, top: [], me: null });
  if (!(await allowRequest("leaderboard", clientIp(request), 60, "1 m"))) {
    return NextResponse.json({ error: "Quá nhiều yêu cầu. Hãy thử lại sau giây lát." }, { status: 429 });
  }

  const { data: publicProfiles, error: profilesError } = await admin
    .from("profiles")
    .select("id, display_name, leaderboard_public");
  if (profilesError) return NextResponse.json({ error: "Chưa tải được bảng xếp hạng." }, { status: 503 });

  const ids = (publicProfiles ?? []).map((row) => row.id as string);
  const progressById = new Map<string, unknown>();
  if (ids.length) {
    const { data: rows, error } = await admin
      .from("student_progress")
      .select("user_id, payload")
      .in("user_id", ids);
    if (error) return NextResponse.json({ error: "Chưa tải được bảng xếp hạng." }, { status: 503 });
    for (const row of rows ?? []) progressById.set(row.user_id as string, row.payload);
  }

  const entries: Entry[] = (publicProfiles ?? []).map((row) => {
    const isPublic = Boolean(row.leaderboard_public);
    return {
      id: row.id as string,
      displayName: isPublic ? (row.display_name as string) : anonymousName(row.id as string),
      isAnonymous: !isPublic,
      ...xpOf(progressById.get(row.id as string)),
    };
  });
  entries.sort((a, b) => b.xp - a.xp || a.displayName.localeCompare(b.displayName, "vi"));

  /* Hạng đồng điểm: cùng XP thì cùng hạng (1, 2, 2, 4). */
  const ranked = entries.map((entry) => ({
    ...entry,
    rank: 1 + entries.filter((other) => other.xp > entry.xp).length,
  }));

  let me: { rank: number; xp: number; levelTitle: string; isPublic: boolean; totalPublic: number } | null = null;
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const [{ data: ownProfile }, { data: ownProgress }] = await Promise.all([
        admin.from("profiles").select("leaderboard_public").eq("id", user.id).maybeSingle(),
        admin.from("student_progress").select("payload").eq("user_id", user.id).maybeSingle(),
      ]);
      const own = xpOf(ownProgress?.payload);
      const isPublic = Boolean(ownProfile?.leaderboard_public);
      const rank = 1 + entries.filter((entry) => entry.id !== user.id && entry.xp > own.xp).length;
      me = { rank, xp: own.xp, levelTitle: own.levelTitle, isPublic, totalPublic: entries.length };
      return NextResponse.json({
        configured: true,
        top: ranked.slice(0, 10).map(({ rank: r, displayName, xp, levelTitle, isAnonymous, id }) => ({
          rank: r, displayName, xp, levelTitle, isAnonymous, isMe: id === user.id,
        })),
        me,
      });
    }
  }

  return NextResponse.json({
    configured: true,
    top: ranked.slice(0, 10).map(({ rank, displayName, xp, levelTitle, isAnonymous }) => ({
      rank, displayName, xp, levelTitle, isAnonymous, isMe: false,
    })),
    me,
  });
}

export async function PUT(request: Request) {
  if (!isCloudConfigured()) return NextResponse.json({ configured: false }, { status: 503 });
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: "Tài khoản trực tuyến chưa được cấu hình." }, { status: 503 });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Hãy đăng nhập để tham gia bảng xếp hạng." }, { status: 401 });
  if (!(await allowRequest("leaderboard-toggle", user.id, 20, "1 m"))) {
    return NextResponse.json({ error: "Thao tác quá nhanh. Hãy thử lại sau giây lát." }, { status: 429 });
  }
  let body: { public?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Dữ liệu chưa hợp lệ." }, { status: 400 }); }
  if (typeof body.public !== "boolean") return NextResponse.json({ error: "Dữ liệu chưa hợp lệ." }, { status: 400 });
  const { error } = await supabase
    .from("profiles")
    .update({ leaderboard_public: body.public })
    .eq("id", user.id);
  if (error) return NextResponse.json({ error: "Chưa lưu được lựa chọn." }, { status: 503 });
  return NextResponse.json({ ok: true, public: body.public });
}
