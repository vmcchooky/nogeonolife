import source from "@/content/source.json";
import type { CalculationQuestion, Formula, Lesson, TheoryQuestion } from "./types";

/* Vùng và toạ độ địa lí nằm ở `regions.ts`; re-export để chỗ dùng cũ
   (`@/lib/content`) không phải sửa import hàng loạt. */
export { regions, regionById, regionByLesson, regionMeta, regionLessons, totalRegions } from "./regions";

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

export const lessonById = new Map(bundle.lessons.map((lesson) => [lesson.id, lesson]));

export const totalLessons = lessons.length;
