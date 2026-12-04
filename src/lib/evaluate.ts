import type { QuestionResponse, QuizQuestion } from "./types";

/**
 * Chấm điểm và hiển thị đáp án cho mọi dạng câu hỏi.
 *
 * Module này chỉ phụ thuộc vào type nên có thể chạy trực tiếp bằng Node
 * (type stripping) trong `scripts/test-question-engine.mjs`.
 */

export function normalizeAnswer(value: string) {
  return value
    .trim()
    .normalize("NFC")
    .toLocaleLowerCase("vi-VN")
    .replace(/\s+/g, " ")
    .replace(/[.,;:!?]+$/g, "");
}

export function trueFalseKey(statementId: string, value: boolean) {
  return `${statementId}:${value ? "T" : "F"}`;
}

function trueFalseKeys(response: QuestionResponse) {
  return (Array.isArray(response) ? response : []).filter((value) => typeof value === "string" && value.includes(":"));
}

function trueFalseLabel(question: QuizQuestion, keys: string[]) {
  return (question.statements ?? [])
    .map((statement) => {
      const picked = keys.find((key) => key.startsWith(`${statement.id}:`));
      const answer = picked?.endsWith(":T") ? "Đúng" : picked?.endsWith(":F") ? "Sai" : "—";
      return `${statement.id.toLocaleUpperCase("vi")} ${answer}`;
    })
    .join(" · ");
}

export function evaluateResponse(question: QuizQuestion, response: QuestionResponse) {
  if (question.type === "true-false") {
    const statements = question.statements ?? [];
    const selected = trueFalseKeys(response);
    if (selected.length !== statements.length) return false;
    return statements.every((statement) => selected.includes(trueFalseKey(statement.id, statement.correct)));
  }
  if (question.type === "numeric") {
    const input = String(response).trim();
    if (!input) return false;
    const value = Number(input.replace(",", ".").replace(/\s/g, ""));
    return Number.isFinite(value) && Math.abs(value - (question.expected ?? 0)) <= (question.tolerance ?? 0.0001);
  }
  if (question.type === "short") {
    const answer = normalizeAnswer(String(response));
    if (!answer) return false;
    return (question.acceptedAnswers ?? []).some((candidate) => normalizeAnswer(candidate) === answer);
  }
  const selected = (Array.isArray(response) ? response : [response]).filter(Boolean).sort();
  const correct = [...(question.correct ?? [])].sort();
  return selected.length === correct.length && selected.every((value, index) => value === correct[index]);
}

export function optionText(question: QuizQuestion, id: string) {
  return question.options?.find((option) => option.id === id)?.text ?? id;
}

export function responseLabel(question: QuizQuestion, response: QuestionResponse) {
  if (question.type === "true-false") return trueFalseLabel(question, trueFalseKeys(response));
  if (question.type === "numeric") return `${response} ${question.unit ?? ""}`.trim();
  if (question.type === "short") return String(response);
  const selected = Array.isArray(response) ? response : [response];
  return selected.filter(Boolean).map((id) => optionText(question, id)).join(", ");
}

export function answerLabel(question: QuizQuestion) {
  if (question.type === "true-false") {
    return trueFalseLabel(question, (question.statements ?? []).map((statement) => trueFalseKey(statement.id, statement.correct)));
  }
  if (question.type === "numeric") return `${question.expected} ${question.unit ?? ""}`.trim();
  if (question.type === "short") return question.acceptedAnswers?.[0] ?? "";
  return (question.correct ?? []).map((id) => optionText(question, id)).join(", ");
}
