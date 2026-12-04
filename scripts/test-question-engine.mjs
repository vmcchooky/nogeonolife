/**
 * Kiểm thử bộ chấm điểm câu hỏi.
 *
 * Chạy: npm run test:engine
 *
 * Node đọc trực tiếp `src/lib/evaluate.ts` bằng cơ chế type stripping, nên
 * không cần thêm thư viện hay bước build trung gian.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import { answerLabel, evaluateResponse, responseLabel } from "../src/lib/evaluate.ts";

let checks = 0;

function check(actual, expected, message) {
  assert.equal(actual, expected, message);
  checks += 1;
}

const base = {
  id: "fixture",
  topic: "Kiểm thử",
  prompt: "Câu hỏi kiểm thử",
  explanation: "Giải thích kiểm thử",
  difficulty: "nhan-biet",
};

/* ---------------------------------------------------------- trắc nghiệm -- */

const single = {
  ...base,
  type: "single",
  options: [{ id: "a", text: "Sai" }, { id: "b", text: "Đúng" }],
  correct: ["b"],
};
check(evaluateResponse(single, "b"), true, "một đáp án: nhận đáp án đúng");
check(evaluateResponse(single, ["b"]), true, "một đáp án: nhận mảng một phần tử");
check(evaluateResponse(single, "a"), false, "một đáp án: loại phương án nhiễu");
check(evaluateResponse(single, ""), false, "một đáp án: bỏ trống là sai");

const multi = {
  ...base,
  type: "multi",
  options: [{ id: "a", text: "A" }, { id: "b", text: "B" }, { id: "c", text: "C" }],
  correct: ["a", "c"],
};
check(evaluateResponse(multi, ["c", "a"]), true, "nhiều đáp án: không phụ thuộc thứ tự");
check(evaluateResponse(multi, ["a"]), false, "nhiều đáp án: thiếu lựa chọn là sai");
check(evaluateResponse(multi, ["a", "b", "c"]), false, "nhiều đáp án: thừa lựa chọn là sai");
check(evaluateResponse(multi, []), false, "nhiều đáp án: bỏ trống là sai");

/* ------------------------------------------------------------- đúng/sai -- */

const statements = [
  { id: "a", text: "A", correct: true },
  { id: "b", text: "B", correct: false },
  { id: "c", text: "C", correct: true },
  { id: "d", text: "D", correct: false },
];
const trueFalse = { ...base, type: "true-false", statements };
const trueFalseKeys = statements.map((statement) => `${statement.id}:${statement.correct ? "T" : "F"}`);

check(evaluateResponse(trueFalse, trueFalseKeys), true, "đúng/sai: đủ bốn ý đúng");
check(evaluateResponse(trueFalse, [...trueFalseKeys].reverse()), true, "đúng/sai: không phụ thuộc thứ tự");
check(
  evaluateResponse(trueFalse, ["a:F", "b:F", "c:T", "d:F"]),
  false,
  "đúng/sai: một ý sai là sai cả câu",
);
check(evaluateResponse(trueFalse, trueFalseKeys.slice(0, 3)), false, "đúng/sai: thiếu một ý là sai");
check(
  evaluateResponse(trueFalse, ["a:T", "a:T", "c:T", "d:F"]),
  false,
  "đúng/sai: lặp một ý không thay được ý còn thiếu",
);

/* -------------------------------------------------------------- tính toán -- */

const numeric = { ...base, type: "numeric", expected: 45.05, tolerance: 0.01, unit: "%" };
check(evaluateResponse(numeric, "45,05"), true, "tính toán: nhận dấu phẩy thập phân");
check(evaluateResponse(numeric, "45.05"), true, "tính toán: nhận dấu chấm thập phân");
check(evaluateResponse(numeric, " 45,05 "), true, "tính toán: bỏ khoảng trắng thừa");
check(evaluateResponse(numeric, "45,11"), false, "tính toán: ngoài dung sai là sai");
check(evaluateResponse(numeric, ""), false, "tính toán: bỏ trống là sai");
check(evaluateResponse(numeric, "abc"), false, "tính toán: chữ không phải số");

/* ------------------------------------------------------------ trả lời ngắn -- */

const short = { ...base, type: "short", acceptedAnswers: ["Dân số chia diện tích"] };
check(evaluateResponse(short, "  DÂN SỐ   CHIA DIỆN TÍCH "), true, "trả lời ngắn: chuẩn hoá hoa/thường và khoảng trắng");
check(evaluateResponse(short, "dân số chia diện tích."), true, "trả lời ngắn: bỏ dấu câu cuối");
check(evaluateResponse(short, "dân số"), false, "trả lời ngắn: thiếu ý là sai");
check(evaluateResponse(short, ""), false, "trả lời ngắn: bỏ trống là sai");

/* ---------------------------------------------------------------- nhãn -- */

check(
  responseLabel(trueFalse, ["a:T", "b:F", "c:T", "d:F"]),
  "A Đúng · B Sai · C Đúng · D Sai",
  "nhãn đúng/sai: đọc được lựa chọn",
);
check(
  answerLabel(trueFalse),
  "A Đúng · B Sai · C Đúng · D Sai",
  "nhãn đúng/sai: đọc được đáp án",
);
check(responseLabel(numeric, "45,05"), "45,05 %", "nhãn tính toán: kèm đơn vị");
check(responseLabel(single, "b"), "Đúng", "nhãn trắc nghiệm: hiện nội dung lựa chọn");

/* ------------------------------------------------------- ngân hàng thật -- */

const bank = [
  ...JSON.parse(fs.readFileSync("src/content/questions-reviewed.json", "utf8")),
  ...JSON.parse(fs.readFileSync("src/content/questions-practice.json", "utf8")),
];
const choiceTypes = new Set(["single-choice", "multi-select", "scenario", "data-interpretation", "map-reading"]);

for (const question of bank) {
  if (choiceTypes.has(question.type)) {
    check(evaluateResponse(question, question.correct), true, `${question.id}: đáp án đã lưu phải chấm đúng`);
  }
  if (question.type === "numeric") {
    check(evaluateResponse(question, String(question.expected)), true, `${question.id}: giá trị đã lưu phải chấm đúng`);
  }
  if (question.type === "short-answer") {
    check(evaluateResponse(question, question.acceptedAnswers[0]), true, `${question.id}: đáp án mẫu phải chấm đúng`);
  }
  if (question.type === "true-false") {
    const keys = question.statements.map((statement) => `${statement.id}:${statement.correct ? "T" : "F"}`);
    check(evaluateResponse(question, keys), true, `${question.id}: bốn ý đã lưu phải chấm đúng`);
    const flipped = keys.map((key, index) =>
      index === 0 ? `${question.statements[0].id}:${question.statements[0].correct ? "F" : "T"}` : key,
    );
    check(evaluateResponse(question, flipped), false, `${question.id}: đảo một ý phải chấm sai`);
  }
}

console.log(`Question engine: ${checks} kiểm tra đã qua (${bank.length} câu trong ngân hàng).`);
