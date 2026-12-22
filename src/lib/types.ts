export type Lesson = {
  id: number;
  group: string;
  name: string;
  title: string;
  sgk?: string;
  html: string;
};

export type FormulaSection = {
  t?: string;
  note?: string;
  rows: string[][];
};

export type Formula = {
  name: string;
  secs: FormulaSection[];
};

export type TheoryQuestion = {
  q: string;
  o: string[];
  a: number;
  why: string;
  topic: string;
};

export type CalculationQuestion = {
  q: string;
  unit: string;
  answer: number;
  tolerance: number;
  why: string;
  topic: string;
};

export type Mission = {
  lessonId: number;
  kind: "map" | "data" | "timeline";
  regionLabel: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  visualTitle: string;
  visualItems: string[];
};

export type Region = {
  id: string;
  title: string;
  sub: string;
  /** Điểm neo trên bản đồ, bằng kinh–vĩ độ (xem `atlas-projection.ts`). */
  lon: number;
  lat: number;
  lessonIds: number[];
};

export type Attempt = {
  id: string;
  kind: "mission" | "quiz";
  lessonId?: number;
  topic: string;
  correct: number;
  total: number;
  score: number;
  answer?: string;
  correctAnswer?: string;
  question?: string;
  explanation?: string;
  date: string;
};

export type StudentProgress = {
  version: 1;
  completedLessons: number[];
  readLessons: number[];
  missionsDone: number[];
  attempts: Attempt[];
  notes: Record<string, string>;
  highlights: Record<string, string[]>;
  studyDays: string[];
  achievementUnlocks: Record<string, string>;
  dailyLog?: Record<string, number>;
  dailyGoal?: number;
  seenAchievements?: string[];
};

export type Profile = {
  username: string;
  displayName: string;
  avatarUrl?: string;
  leaderboardPublic?: boolean;
};

/* ------------------------------------------------------------------ */
/* Practice question bank                                             */
/* ------------------------------------------------------------------ */

export type QuestionType =
  | "single"
  | "multi"
  | "true-false"
  | "numeric"
  | "short"
  | "table"
  | "map"
  | "scenario"
  | "mission";

export type Difficulty = "nhan-biet" | "thong-hieu" | "van-dung";

export type QuestionOption = { id: string; text: string };

export type DataTable = {
  caption: string;
  columns: string[];
  rows: string[][];
};

export type SchematicMap = {
  title: string;
  note: string;
  variant?: "us-profile" | "malacca" | "urals" | "hormuz" | "suez" | "china-profile" | "us-oceans" | "asean-parts" | "andes" | "china-eastwest" | "russia-density" | "cape-ports" | "japan-plates";
  places: { name: string; x: number; y: number }[];
};

export type QuizQuestion = {
  id: string;
  type: QuestionType;
  topic: string;
  prompt: string;
  explanation: string;
  lessonId?: number;
  regionId?: string;
  difficulty: Difficulty;
  objective?: string;
  source?: string;
  situation?: string;
  options?: QuestionOption[];
  correct?: string[];
  statements?: { id: string; text: string; correct: boolean }[];
  expected?: number;
  tolerance?: number;
  unit?: string;
  acceptedAnswers?: string[];
  table?: DataTable;
  map?: SchematicMap;
  visualTitle?: string;
  visualItems?: string[];
};

export type QuestionResponse = string | string[];

export type PracticeRecord = {
  question: QuizQuestion;
  response: QuestionResponse;
  chosenLabel: string;
  correctLabel: string;
  correct: boolean;
};
