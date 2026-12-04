import source from "@/content/source.json";
import type { CalculationQuestion, Formula, Lesson, Region, TheoryQuestion } from "./types";

type SourceBundle = {
  lessons: Lesson[];
  formulas: Formula[];
  qTheory: TheoryQuestion[];
  qCalc: CalculationQuestion[];
};

const bundle = source as SourceBundle;

export const lessons = bundle.lessons.filter((lesson) => lesson.id > 0);
export const appendix = bundle.lessons.find((lesson) => lesson.id === 0);
export const formulas = bundle.formulas;
export const theoryQuestions = bundle.qTheory;
export const calculationQuestions = bundle.qCalc;

export const regions: Region[] = [
  { id: "world", title: "Bức tranh toàn cầu", sub: "Kết nối và phát triển", x: 50, y: 25, lessonIds: [1, 2, 4] },
  { id: "latin", title: "Mỹ La-tinh", sub: "Từ Andes đến Amazon", x: 28, y: 58, lessonIds: [6, 7] },
  { id: "europe", title: "Châu Âu", sub: "Một liên minh nhiều sắc màu", x: 52, y: 34, lessonIds: [9] },
  { id: "asean", title: "Đông Nam Á", sub: "Những nhịp cầu biển đảo", x: 70, y: 57, lessonIds: [11, 12, 13] },
  { id: "west-asia", title: "Tây Nam Á", sub: "Ngã ba ba châu lục", x: 60, y: 44, lessonIds: [15, 16] },
  { id: "usa", title: "Hoa Kỳ", sub: "Một không gian rộng lớn", x: 24, y: 37, lessonIds: [18, 19] },
  { id: "eurasia", title: "Bắc Á & Đông Á", sub: "Nga · Nhật Bản · Trung Quốc", x: 76, y: 37, lessonIds: [20, 21, 23, 24, 26, 27] },
  { id: "africa", title: "Nam Phi", sub: "Mũi cực nam châu Phi", x: 54, y: 73, lessonIds: [30, 31] },
];

export const lessonById = new Map(bundle.lessons.map((lesson) => [lesson.id, lesson]));

export const regionByLesson = new Map<number, Region>();
for (const region of regions) for (const id of region.lessonIds) regionByLesson.set(id, region);

export const regionById = new Map(regions.map((region) => [region.id, region]));

export const totalLessons = lessons.length;
