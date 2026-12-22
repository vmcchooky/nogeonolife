import { NextResponse } from "next/server";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient, isCloudConfigured } from "@/lib/supabase/server";
import { getStudyStats, LEVELS, normalizeProgress } from "@/lib/progress";

/* Bảng xếp hạng XP: mọi tài khoản đều có mặt. Ai tự bật
   leaderboard_public thì hiện tên thật; chưa bật thì hiện tên ẩn danh
   cố định suy ra từ mã tài khoản (không lộ mã, không đổi theo lần tải
   để học sinh nhận ra dòng của mình). XP tính lại ở máy chủ từ payload
   tiến độ bằng đúng công thức của app, không tin số client gửi lên. */

type Entry = {
  id: string; displayName: string; xp: number; levelTitle: string; isAnonymous: boolean;
  lessonsDone: number; questionsDone: number; accuracy: number; regionsDone: number;
};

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
  const normalized = normalizeProgress(payload);
  const stats = getStudyStats(normalized);
  return {
    xp: stats.xp, levelTitle: stats.levelTitle,
    lessonsDone: normalized.completedLessons.length,
    questionsDone: stats.total, accuracy: stats.accuracy,
    regionsDone: stats.completedRegions,
  };
}

const EMPTY_SCORE: ReturnType<typeof xpOf> = { xp: 0, levelTitle: LEVELS[0].title, lessonsDone: 0, questionsDone: 0, accuracy: 0, regionsDone: 0 };

function levelTitleOf(xp: number) {
  let title: (typeof LEVELS)[number]["title"] = LEVELS[0].title;
  for (const level of LEVELS) if (xp >= level.min) title = level.title;
  return title;
}

/* Đệm ngắn trong bộ nhớ tiến trình: bảng chỉ đổi khi có người học thêm
   hoặc bật/tắt hiện tên, 15 giây là đủ tươi mà đỡ tải Supabase mỗi lần mở. */
let cache: { at: number; entries: Entry[] } | null = null;
const CACHE_MS = 15_000;

export async function GET(request: Request) {
  if (!isCloudConfigured()) return NextResponse.json({ configured: false, top: [], me: null });
  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ configured: false, top: [], me: null });
  if (!(await allowRequest("leaderboard", clientIp(request), 60, "1 m"))) {
    return NextResponse.json({ error: "Quá nhiều yêu cầu. Hãy thử lại sau giây lát." }, { status: 429 });
  }

  const supabase = await createSupabaseServerClient();
  const userPromise = supabase
    ? supabase.auth.getUser().then(({ data }) => data.user)
    : Promise.resolve(null);

  let entries: Entry[];
  if (cache && Date.now() - cache.at < CACHE_MS) {
    entries = cache.entries;
  } else {
    /* Ba truy vấn chạy song song; XP đọc từ cột lưu sẵn, chỉ khi cột
       chưa có (migration chưa chạy) mới tải payload để tính lại. */
    const [profilesResult, xpResult] = await Promise.all([
      admin.from("profiles").select("id, display_name, leaderboard_public"),
      admin.from("student_progress").select("user_id, xp, lessons_done, questions_done, correct_done, regions_done"),
    ]);
    if (profilesResult.error) return NextResponse.json({ error: "Chưa tải được bảng xếp hạng." }, { status: 503 });

    const xpById = new Map<string, ReturnType<typeof xpOf>>();
    if (!xpResult.error) {
      for (const row of xpResult.data ?? []) {
        const xp = Number(row.xp) || 0;
        const questionsDone = Number(row.questions_done) || 0;
        const correctDone = Number(row.correct_done) || 0;
        xpById.set(row.user_id as string, {
          xp, levelTitle: levelTitleOf(xp),
          lessonsDone: Number(row.lessons_done) || 0,
          questionsDone,
          accuracy: questionsDone ? Math.round((correctDone / questionsDone) * 100) : 0,
          regionsDone: Number(row.regions_done) || 0,
        });
      }
    } else {
      const { data: rows, error } = await admin.from("student_progress").select("user_id, payload");
      if (error) return NextResponse.json({ error: "Chưa tải được bảng xếp hạng." }, { status: 503 });
      for (const row of rows ?? []) xpById.set(row.user_id as string, xpOf(row.payload));
    }

    entries = (profilesResult.data ?? []).map((row) => {
      const isPublic = Boolean(row.leaderboard_public);
      const score = xpById.get(row.id as string) ?? { ...EMPTY_SCORE, levelTitle: levelTitleOf(0) };
      return {
        id: row.id as string,
        displayName: isPublic ? (row.display_name as string) : anonymousName(row.id as string),
        isAnonymous: !isPublic,
        ...score,
      };
    });
    entries.sort((a, b) => b.xp - a.xp || a.displayName.localeCompare(b.displayName, "vi"));
    cache = { at: Date.now(), entries };
  }

  /* Hạng đồng điểm: cùng XP thì cùng hạng (1, 2, 2, 4). */
  const ranked = entries.map((entry) => ({
    ...entry,
    rank: 1 + entries.filter((other) => other.xp > entry.xp).length,
  }));

  let me: { rank: number; xp: number; levelTitle: string; isPublic: boolean; totalPublic: number; lessonsDone: number; questionsDone: number; accuracy: number; regionsDone: number } | null = null;
  const user = await userPromise;
  if (user) {
      const ownEntry = entries.find((entry) => entry.id === user.id);
      const own = ownEntry ?? { ...EMPTY_SCORE, levelTitle: levelTitleOf(0) };
      const isPublic = ownEntry ? !ownEntry.isAnonymous : false;
      const rank = 1 + entries.filter((entry) => entry.id !== user.id && entry.xp > own.xp).length;
      me = { rank, xp: own.xp, levelTitle: own.levelTitle, isPublic, totalPublic: entries.length, lessonsDone: own.lessonsDone, questionsDone: own.questionsDone, accuracy: own.accuracy, regionsDone: own.regionsDone };
      return NextResponse.json({
        configured: true,
        top: ranked.slice(0, 10).map(({ id, ...entry }) => ({ ...entry, isMe: id === user.id })),
        me,
      });
  }

  return NextResponse.json({
    configured: true,
    top: ranked.slice(0, 10).map(({ id: _id, ...entry }) => ({ ...entry, isMe: false })),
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
  const { data: updated, error } = await supabase
    .from("profiles")
    .update({ leaderboard_public: body.public })
    .eq("id", user.id)
    .select("display_name")
    .maybeSingle();
  if (error) return NextResponse.json({ error: "Chưa lưu được lựa chọn." }, { status: 503 });
  cache = null;
  return NextResponse.json({
    ok: true,
    public: body.public,
    displayName: body.public ? (updated?.display_name as string | undefined) ?? null : anonymousName(user.id),
  });
}
