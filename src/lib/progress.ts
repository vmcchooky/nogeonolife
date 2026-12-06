import { lessons, regions } from "./content";
import { missions } from "./missions";
import type { Attempt, StudentProgress } from "./types";

export const LOCAL_PROGRESS_KEY = "nogeonolife-progress-v1";

export const DEFAULT_DAILY_GOAL = 3;

export type AchievementDefinition = {
  id: string;
  title: string;
  description: string;
  family: "progress" | "skill" | "habit" | "collect";
};

export const achievementDefinitions: AchievementDefinition[] = [
  { id: "first-stamp", title: "Con dấu đầu tiên", description: "Hoàn thành bài học đầu tiên trên bản đồ.", family: "progress" },
  { id: "map-reader", title: "Tay đọc bản đồ", description: "Trả lời đúng năm nhiệm vụ thực địa.", family: "skill" },
  { id: "streak-7", title: "Một tuần bền bỉ", description: "Học trong bảy ngày liên tiếp.", family: "habit" },
  { id: "accuracy-80", title: "Độ chính xác 80%", description: "Đạt 80% trở lên sau ít nhất 10 câu đã làm.", family: "skill" },
  { id: "perfect-round", title: "Trọn vẹn một lượt", description: "Đúng toàn bộ câu trong một lượt luyện từ 5 câu.", family: "skill" },
  { id: "all-lessons", title: "Đi hết chặng đường", description: "Hoàn thành toàn bộ 21 bài học.", family: "collect" },
];

export const LEVELS = [
  { level: 1, min: 0, title: "Người mở bản đồ" },
  { level: 2, min: 120, title: "Lữ khách" },
  { level: 3, min: 300, title: "Nhà thám hiểm" },
  { level: 4, min: 560, title: "Người dẫn đường" },
  { level: 5, min: 900, title: "Nhà địa lí" },
  { level: 6, min: 1300, title: "Huyền thoại Atlas" },
] as const;

export function emptyProgress(): StudentProgress {
  return {
    version: 1,
    completedLessons: [],
    readLessons: [],
    missionsDone: [],
    attempts: [],
    notes: {},
    highlights: {},
    studyDays: [],
    achievementUnlocks: {},
    dailyLog: {},
    dailyGoal: DEFAULT_DAILY_GOAL,
    seenAchievements: [],
  };
}

export function normalizeProgress(value: unknown): StudentProgress {
  if (!value || typeof value !== "object") return emptyProgress();
  const input = value as Partial<StudentProgress>;
  if (input.version !== 1) return emptyProgress();
  const base = emptyProgress();
  return {
    ...base,
    ...input,
    completedLessons: Array.isArray(input.completedLessons) ? input.completedLessons.filter(Number.isFinite) : [],
    readLessons: Array.isArray(input.readLessons) ? input.readLessons.filter(Number.isFinite) : [],
    missionsDone: Array.isArray(input.missionsDone) ? input.missionsDone.filter(Number.isFinite) : [],
    attempts: Array.isArray(input.attempts) ? input.attempts.slice(0, 500) : [],
    notes: input.notes && typeof input.notes === "object" ? input.notes : {},
    highlights: input.highlights && typeof input.highlights === "object" ? input.highlights : {},
    studyDays: Array.isArray(input.studyDays) ? input.studyDays : [],
    achievementUnlocks: input.achievementUnlocks && typeof input.achievementUnlocks === "object" ? input.achievementUnlocks : {},
    dailyLog: input.dailyLog && typeof input.dailyLog === "object" ? input.dailyLog : {},
    dailyGoal: typeof input.dailyGoal === "number" && input.dailyGoal > 0 ? input.dailyGoal : DEFAULT_DAILY_GOAL,
    seenAchievements: Array.isArray(input.seenAchievements) ? input.seenAchievements : [],
  };
}

/* Union-merge two copies of a journey (device + cloud) so signing in
   never throws away work done as a guest or on another device. Local
   wins for hand-written content (notes); tallies take the max so the
   same day synced twice is not counted twice. */
export function mergeProgress(local: StudentProgress, cloud: StudentProgress): StudentProgress {
  const unionNumbers = (a: number[], b: number[]) => [...new Set([...a, ...b])].sort((x, y) => x - y);
  const unionStrings = (a: string[], b: string[]) => [...new Set([...a, ...b])].sort();
  const attemptsById = new Map<string, StudentProgress["attempts"][number]>();
  for (const attempt of [...cloud.attempts, ...local.attempts]) attemptsById.set(attempt.id, attempt);
  const highlights: Record<string, string[]> = { ...cloud.highlights };
  for (const [key, value] of Object.entries(local.highlights)) {
    highlights[key] = [...new Set([...(highlights[key] ?? []), ...value])];
  }
  const dailyLog: Record<string, number> = { ...cloud.dailyLog };
  for (const [day, steps] of Object.entries(local.dailyLog ?? {})) {
    dailyLog[day] = Math.max(dailyLog[day] ?? 0, steps);
  }
  return {
    version: 1,
    completedLessons: unionNumbers(local.completedLessons, cloud.completedLessons),
    readLessons: unionNumbers(local.readLessons, cloud.readLessons),
    missionsDone: unionNumbers(local.missionsDone, cloud.missionsDone),
    attempts: [...attemptsById.values()].slice(-500),
    notes: { ...cloud.notes, ...local.notes },
    highlights,
    studyDays: unionStrings(local.studyDays, cloud.studyDays),
    achievementUnlocks: { ...cloud.achievementUnlocks, ...local.achievementUnlocks },
    dailyLog,
    dailyGoal: local.dailyGoal ?? cloud.dailyGoal,
    seenAchievements: unionStrings(local.seenAchievements ?? [], cloud.seenAchievements ?? []),
  };
}

/* Tạo một lần cho cả module — trước đây mỗi lần hỏi ngày lại dựng mới. */
const dayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Ho_Chi_Minh",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function todayKey(date = new Date()): string {
  const parts = dayFormatter.formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function dayOffsetKey(offset: number) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return todayKey(date);
}

export function logActivity(progress: StudentProgress, steps = 1): StudentProgress {
  const day = todayKey();
  return {
    ...progress,
    studyDays: [...new Set([...progress.studyDays, day])].sort().slice(-400),
    dailyLog: { ...(progress.dailyLog ?? {}), [day]: (progress.dailyLog?.[day] ?? 0) + steps },
  };
}

export function recordAttempt(progress: StudentProgress, attempt: Attempt): StudentProgress {
  const next = {
    ...progress,
    attempts: [attempt, ...progress.attempts].slice(0, 500),
  };
  return unlockAchievements(next);
}

export function recordAttempts(progress: StudentProgress, attempts: Attempt[]): StudentProgress {
  if (!attempts.length) return progress;
  const next = {
    ...progress,
    attempts: [...attempts, ...progress.attempts].slice(0, 500),
  };
  return unlockAchievements(next);
}

export function markLessonRead(progress: StudentProgress, lessonId: number): StudentProgress {
  if (progress.readLessons.includes(lessonId)) return progress;
  return { ...progress, readLessons: [...progress.readLessons, lessonId] };
}

export function markMissionDone(progress: StudentProgress, lessonId: number): StudentProgress {
  if (progress.missionsDone.includes(lessonId)) return progress;
  return { ...progress, missionsDone: [...progress.missionsDone, lessonId] };
}

export function completeLesson(progress: StudentProgress, lessonId: number): StudentProgress {
  const next = logActivity({
    ...progress,
    completedLessons: [...new Set([...progress.completedLessons, lessonId])],
  });
  return unlockAchievements(next);
}

export function updateNote(progress: StudentProgress, lessonId: number, note: string): StudentProgress {
  return { ...progress, notes: { ...progress.notes, [lessonId]: note } };
}

export function updateHighlights(progress: StudentProgress, lessonId: number, highlights: string[]): StudentProgress {
  return { ...progress, highlights: { ...progress.highlights, [lessonId]: [...new Set(highlights)] } };
}

export function markAchievementsSeen(progress: StudentProgress, ids: string[]): StudentProgress {
  if (!ids.length) return progress;
  return { ...progress, seenAchievements: [...new Set([...(progress.seenAchievements ?? []), ...ids])] };
}

function completedRegionCount(progress: StudentProgress) {
  return regions.filter((region) => region.lessonIds.every((id) => progress.completedLessons.includes(id))).length;
}

export function getStudyStats(progress: StudentProgress) {
  const correct = progress.attempts.reduce((sum, attempt) => sum + attempt.correct, 0);
  const total = progress.attempts.reduce((sum, attempt) => sum + attempt.total, 0);
  const successfulMissions = new Set(
    progress.attempts.filter((attempt) => attempt.kind === "mission" && attempt.score >= 8).map((attempt) => attempt.lessonId),
  ).size;
  const completedRegions = completedRegionCount(progress);
  const xp = progress.completedLessons.length * 12 + correct * 6 + completedRegions * 20;
  const accuracy = total ? Math.round((correct / total) * 100) : 0;
  const nextRegion = regions.find((region) => !region.lessonIds.every((id) => progress.completedLessons.includes(id)));
  let levelIndex = 0;
  LEVELS.forEach((entry, index) => { if (xp >= entry.min) levelIndex = index; });
  const level = LEVELS[levelIndex];
  const nextLevel = LEVELS[levelIndex + 1];
  const levelProgress = nextLevel
    ? Math.round(((xp - level.min) / (nextLevel.min - level.min)) * 100)
    : 100;
  const streak = getStreak(progress);
  const today = todayKey();
  const todayDone = progress.dailyLog?.[today] ?? 0;
  const dailyGoal = progress.dailyGoal ?? DEFAULT_DAILY_GOAL;
  const bestRound = progress.attempts
    .filter((attempt) => attempt.kind === "quiz" && attempt.total >= 5)
    .reduce((best, attempt) => Math.max(best, attempt.score), 0);

  return {
    correct,
    total,
    accuracy,
    xp,
    successfulMissions,
    completedRegions,
    totalRegions: regions.length,
    nextRegion,
    streak,
    todayDone,
    dailyGoal,
    bestRound,
    level: level.level,
    levelTitle: level.title,
    nextLevel,
    levelProgress,
    lessonCount: lessons.length,
    missionCount: missions.length,
  };
}

export function getStreak(progress: StudentProgress): number {
  const days = new Set([
    ...(progress.studyDays ?? []),
    ...Object.entries(progress.dailyLog ?? {}).filter(([, value]) => value > 0).map(([day]) => day),
  ]);
  if (!days.size) return 0;
  let cursor = days.has(todayKey()) ? 0 : days.has(dayOffsetKey(-1)) ? -1 : null;
  if (cursor === null) return 0;
  let streak = 0;
  while (days.has(dayOffsetKey(cursor))) {
    streak += 1;
    cursor -= 1;
  }
  return streak;
}

export function lastSevenDays(progress: StudentProgress) {
  const days = new Set(progress.studyDays ?? []);
  return Array.from({ length: 7 }, (_, index) => {
    const offset = index - 6;
    const key = dayOffsetKey(offset);
    return { key, active: days.has(key) || (progress.dailyLog?.[key] ?? 0) > 0, label: new Date(`${key}T12:00:00+07:00`).getDate() };
  });
}

function unlockedIds(progress: StudentProgress): Set<string> {
  const unlocked = new Set<string>();
  const stats = getStudyStats(progress);
  if (progress.completedLessons.length > 0) unlocked.add("first-stamp");
  if (stats.successfulMissions >= 5) unlocked.add("map-reader");
  if (stats.streak >= 7) unlocked.add("streak-7");
  if (stats.total >= 10 && stats.accuracy >= 80) unlocked.add("accuracy-80");
  if (progress.attempts.some((attempt) => attempt.kind === "quiz" && attempt.total >= 5 && attempt.correct === attempt.total)) unlocked.add("perfect-round");
  if (progress.completedLessons.length >= lessons.length) unlocked.add("all-lessons");
  return unlocked;
}

export function unlockAchievements(progress: StudentProgress): StudentProgress {
  const next = { ...progress, achievementUnlocks: { ...progress.achievementUnlocks } };
  const now = new Date().toISOString();
  for (const id of unlockedIds(next)) next.achievementUnlocks[id] ??= now;
  return next;
}

export function achievementStatus(progress: StudentProgress) {
  return achievementDefinitions.map((definition) => ({
    definition,
    unlocked: Boolean(progress.achievementUnlocks[definition.id]),
    unlockedAt: progress.achievementUnlocks[definition.id],
  }));
}

export function newestUnlocks(progress: StudentProgress, seen: string[] = []) {
  const seenSet = new Set(seen);
  return achievementDefinitions.filter((definition) => progress.achievementUnlocks[definition.id] && !seenSet.has(definition.id));
}
