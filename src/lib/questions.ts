import practiceBank from "@/content/questions-practice.json";
import reviewedBank from "@/content/questions-reviewed.json";
import { calculationQuestions, regionByLesson, theoryQuestions } from "./content";
import { missions } from "./missions";
import type { Difficulty, QuestionOption, QuestionType, QuizQuestion } from "./types";

export {
  answerLabel, evaluateResponse, normalizeAnswer, optionText, responseLabel, trueFalseKey,
} from "./evaluate";

type RawLessonQuestion = {
  id: string;
  lessonId: number | null;
  topic: string;
  objective: string;
  difficulty: Difficulty;
  sourceRef: string;
  reviewStatus?: "draft" | "published";
  type: "single-choice" | "multi-select" | "true-false" | "short-answer" | "numeric" | "data-interpretation" | "map-reading" | "scenario";
  prompt: string;
  explanation: string;
  options?: QuestionOption[];
  correct?: string[];
  statements?: { id: string; text: string; correct: boolean }[];
  acceptedAnswers?: string[];
  expected?: number;
  tolerance?: number;
  unit?: string;
  situation?: string;
  table?: { caption: string; columns: string[]; rows: string[][] };
  map?: { title: string; note: string; variant?: "us-profile" | "malacca" | "urals" | "hormuz" | "suez" | "china-profile" | "us-oceans" | "asean-parts" | "andes" | "china-eastwest" | "russia-density" | "cape-ports" | "japan-plates"; places: { name: string; x: number; y: number }[] };
};

const typeMap: Record<RawLessonQuestion["type"], QuestionType> = {
  "single-choice": "single",
  "multi-select": "multi",
  "true-false": "true-false",
  "short-answer": "short",
  "numeric": "numeric",
  "data-interpretation": "table",
  "map-reading": "map",
  scenario: "scenario",
};

/**
 * Only reviewed questions reach a practice round. The draft bank that used to
 * live in this build has been replaced by the published bank: every entry here
 * has passed the editorial audit, so a session never repeats a rough draft.
 */
const authored = [...(reviewedBank as RawLessonQuestion[]), ...(practiceBank as RawLessonQuestion[])]
  .filter((question) => question.reviewStatus !== "draft")
  .map<QuizQuestion>((question) => ({
    id: question.id,
    type: typeMap[question.type],
    topic: question.topic,
    prompt: question.prompt,
    explanation: question.explanation,
    lessonId: question.lessonId ?? undefined,
    regionId: question.lessonId ? regionByLesson.get(question.lessonId)?.id : undefined,
    difficulty: question.difficulty,
    objective: question.objective,
    source: question.sourceRef,
    situation: question.situation,
    options: question.options,
    correct: question.correct,
    statements: question.statements,
    acceptedAnswers: question.acceptedAnswers,
    expected: question.expected,
    tolerance: question.tolerance,
    unit: question.unit,
    table: question.table,
    map: question.map,
  }));

const skillTheory = theoryQuestions.map<QuizQuestion>((question, index) => ({
  id: `skill-theory-${index + 1}`,
  type: "single",
  topic: question.topic,
  prompt: question.q,
  explanation: question.why,
  difficulty: "nhan-biet",
  options: question.o.map((text, optionIndex) => ({ id: String.fromCharCode(97 + optionIndex), text })),
  correct: [String.fromCharCode(97 + question.a)],
}));

const skillCalculation = calculationQuestions.map<QuizQuestion>((question, index) => ({
  id: `skill-calc-${index + 1}`,
  type: "numeric",
  topic: question.topic,
  prompt: question.q,
  explanation: question.why,
  difficulty: "van-dung",
  expected: question.answer,
  tolerance: question.tolerance,
  unit: question.unit,
}));

const fieldMissions = missions.map<QuizQuestion>((mission) => ({
  id: `mission-${mission.lessonId}`,
  type: "mission",
  topic: mission.regionLabel,
  prompt: mission.prompt,
  explanation: mission.explanation,
  lessonId: mission.lessonId,
  regionId: regionByLesson.get(mission.lessonId)?.id,
  difficulty: "thong-hieu",
  options: mission.options.map((text, index) => ({ id: String.fromCharCode(97 + index), text })),
  correct: [String.fromCharCode(97 + mission.answer)],
  visualTitle: mission.visualTitle,
  visualItems: mission.visualItems,
}));

export const questionBank: QuizQuestion[] = [
  ...authored,
  ...fieldMissions,
  ...skillTheory,
  ...skillCalculation,
];

export const questionById = new Map(questionBank.map((question) => [question.id, question]));

export const typeLabels: Record<QuestionType, string> = {
  single: "Trắc nghiệm",
  multi: "Chọn nhiều đáp án",
  "true-false": "Đúng / Sai · 4 ý",
  numeric: "Tính toán",
  short: "Trả lời ngắn",
  table: "Đọc bảng số liệu",
  map: "Đọc lược đồ",
  scenario: "Tình huống",
  mission: "Nhiệm vụ bản đồ",
};

export const difficultyLabels: Record<Difficulty, string> = {
  "nhan-biet": "Nhận biết",
  "thong-hieu": "Thông hiểu",
  "van-dung": "Vận dụng",
};

export type PracticeFocus = "mixed" | "skills" | "data" | "region";

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

export function buildSession(options: {
  focus: PracticeFocus;
  regionId?: string;
  lessonId?: number;
  count?: number;
}): QuizQuestion[] {
  const { focus, regionId, lessonId, count = 10 } = options;
  let pool = questionBank;

  if (lessonId != null) {
    pool = pool.filter((question) => question.lessonId === lessonId);
  } else if (focus === "region" && regionId) {
    pool = pool.filter((question) => question.regionId === regionId);
  } else if (focus === "skills") {
    pool = pool.filter((question) => question.type === "numeric" || question.type === "short");
  } else if (focus === "data") {
    pool = pool.filter((question) => question.type === "table" || question.type === "map" || question.type === "scenario" || question.type === "multi" || question.type === "true-false");
  }

  if (!pool.length) pool = questionBank;
  return shuffle(pool).slice(0, Math.min(count, pool.length));
}

export function regionQuestionCount(regionId: string) {
  return questionBank.filter((question) => question.regionId === regionId).length;
}
