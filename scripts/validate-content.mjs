/**
 * Kiểm tra ngân hàng nội dung trước khi phát hành.
 *
 * Chạy: npm run check:content
 *
 * Script chỉ đọc JSON nên không cần thêm thư viện. Mọi câu chưa đạt chuẩn
 * (thiếu đáp án, trùng mã, câu Đúng/Sai không đủ bốn ý, bài không tồn tại…)
 * đều được liệt kê và trả mã lỗi 1.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));

const source = read("src/content/source.json");
const reviewed = read("src/content/questions-reviewed.json");
const practice = read("src/content/questions-practice.json");

const lessons = source.lessons.filter((lesson) => lesson.id > 0);
const lessonIds = new Set(lessons.map((lesson) => lesson.id));
const bank = [...reviewed, ...practice];

/** Chủ đề mặc định theo bài, dùng để phát hiện câu hỏi ghi chủ đề chung chung. */
const lessonTopics = new Map(
  lessons.map((lesson) => [lesson.id, lesson.name.replace(/^Bài \d+ · /, "").split(":")[0].trim()]),
);

/** Bỏ dấu tiếng Việt để so khớp từ khoá. */
const fold = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLocaleLowerCase("vi-VN");

/** Từ nối, không dùng để nhận diện chủ đề. */
const topicStopWords = new Set(["va", "voi", "cua", "cac", "mot", "chi", "the", "trong", "hoa", "cong", "a", "o"]);

/** Từ khoá nhận diện từng bài; hai địa danh khác nhau không được trùng nhau. */
const lessonKeywords = new Map([
  [1, ["gdp", "hdi", "thu", "nhap", "gia", "chenh", "lech", "muc", "song", "trinh", "nhom", "nuoc", "phat", "trien", "xa", "hoi"]],
  [2, ["toan", "cau", "khu", "vuc", "hoa"]],
  [4, ["to", "chuc", "quoc", "te", "wto", "who", "unesco", "icao", "an", "nin", "thuong", "mai", "moi", "truong"]],
  [6, ["my", "la", "tinh", "latinh", "andes", "amazon", "nam"]],
  [7, ["my", "la", "tinh", "latinh", "xuat", "khau", "nong", "nghiep", "kinh", "te"]],
  [9, ["lien", "minh", "chau", "au", "eu", "euro"]],
  [11, ["dong", "nam", "dao", "gio", "mua", "eo", "bien"]],
  [12, ["dong", "nam", "bien", "nong", "nghiep", "kinh", "te"]],
  [13, ["asean", "thanh", "vien", "hoi"]],
  [15, ["tay", "nam", "homuz", "dau", "khi"]],
  [16, ["tay", "nam", "dau", "khi", "kinh", "te"]],
  [18, ["hoa", "ky", "thai", "binh", "duong", "dia", "hinh"]],
  [19, ["hoa", "ky", "cong", "nghiep", "nong", "kinh", "te"]],
  [20, ["nga", "uran", "chau", "lien", "bang"]],
  [21, ["nga", "nang", "luong", "lien", "bang", "kinh", "te"]],
  [23, ["nhat", "ban", "dao", "dat", "nui", "lu"]],
  [24, ["nhat", "ban", "thuong", "mai", "kinh", "te"]],
  [26, ["trung", "quoc", "mien", "song"]],
  [27, ["trung", "quoc", "chuoi", "gia", "tri", "kinh", "te"]],
  [30, ["phi", "tai", "nguyen", "khoang", "san"]],
  [31, ["phi", "cong", "bien", "dich", "vu", "kinh", "te"]],
]);

const keywords = (value) =>
  fold(value)
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length >= 2 && !topicStopWords.has(word));

/** Chủ đề hợp lệ khi có từ khoá của bài, không chỉ trùng một chữ. */
const topicMatchesLesson = (topic, lessonId) => {
  const words = keywords(topic);
  const allowed = lessonKeywords.get(lessonId) ?? [];
  return words.some((word) => allowed.includes(word));
};

const validTypes = new Set([
  "single-choice",
  "multi-select",
  "short-answer",
  "numeric",
  "data-interpretation",
  "map-reading",
  "scenario",
  "true-false",
]);
const validDifficulties = new Set(["nhan-biet", "thong-hieu", "van-dung"]);
const choiceTypes = new Set(["single-choice", "multi-select", "scenario", "data-interpretation", "map-reading"]);

const failures = [];
const questionIds = new Set();
const prompts = new Map();

const normalize = (value) =>
  String(value ?? "")
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{N} ]/gu, "")
    .replace(/\s+/g, " ")
    .trim();

bank.forEach((question, index) => {
  const label = `Câu ${index + 1} (${question.id || "không mã"})`;

  if (!question.id || questionIds.has(question.id)) failures.push(`${label}: thiếu hoặc trùng mã.`);
  questionIds.add(question.id);

  for (const field of ["topic", "objective", "sourceRef", "prompt", "explanation"]) {
    if (!String(question[field] ?? "").trim()) failures.push(`${label}: thiếu ${field}.`);
  }

  if (!validTypes.has(question.type)) failures.push(`${label}: dạng câu hỏi không hỗ trợ (${question.type}).`);
  if (!validDifficulties.has(question.difficulty)) failures.push(`${label}: độ khó không hợp lệ (${question.difficulty}).`);
  if (question.reviewStatus !== "draft" && question.reviewStatus !== "published") {
    failures.push(`${label}: trạng thái biên tập không hợp lệ.`);
  }
  if (question.lessonId !== null && !lessonIds.has(question.lessonId)) {
    failures.push(`${label}: bài ${question.lessonId} không tồn tại.`);
  }

  const key = normalize(question.prompt);
  if (key) {
    if (prompts.has(key)) failures.push(`${label}: trùng nội dung với ${prompts.get(key)}.`);
    else prompts.set(key, question.id);
  }

  if (choiceTypes.has(question.type)) {
    const options = Array.isArray(question.options) ? question.options : [];
    const optionIds = new Set(options.map((option) => option.id));
    const correct = Array.isArray(question.correct) ? question.correct : [];
    if (options.length < 2 || options.some((option) => !String(option.text ?? "").trim())) {
      failures.push(`${label}: cần ít nhất hai lựa chọn hợp lệ.`);
    }
    if (optionIds.size !== options.length) failures.push(`${label}: mã lựa chọn bị trùng.`);
    if (correct.length === 0 || correct.some((answer) => !optionIds.has(answer))) {
      failures.push(`${label}: đáp án đúng không khớp lựa chọn.`);
    }
    if (question.type !== "multi-select" && correct.length !== 1) {
      failures.push(`${label}: dạng một đáp án phải có đúng một đáp án đúng.`);
    }
  }

  if (question.type === "short-answer") {
    const accepted = Array.isArray(question.acceptedAnswers) ? question.acceptedAnswers : [];
    if (accepted.length === 0 || accepted.some((answer) => !String(answer).trim())) {
      failures.push(`${label}: cần ít nhất một đáp án chấp nhận.`);
    }
  }

  if (question.type === "true-false") {
    const statements = Array.isArray(question.statements) ? question.statements : [];
    const statementIds = new Set(statements.map((statement) => statement.id));
    if (
      statements.length !== 4 ||
      statementIds.size !== 4 ||
      statements.some((statement) => !String(statement.text ?? "").trim() || typeof statement.correct !== "boolean")
    ) {
      failures.push(`${label}: câu Đúng/Sai cần đúng bốn mệnh đề có mã, nội dung và đáp án hợp lệ.`);
    }
  }

  if (question.type === "numeric") {
    if (
      !Number.isFinite(question.expected) ||
      !Number.isFinite(question.tolerance) ||
      question.tolerance < 0 ||
      !String(question.unit ?? "").trim()
    ) {
      failures.push(`${label}: giá trị, dung sai hoặc đơn vị không hợp lệ.`);
    } else if (question.tolerance === 0) {
      /* Đáp số trong SGK luôn là số nguyên hoặc số thập phân hữu hạn; dung sai
         bằng 0 chỉ hợp lệ khi phép tính cho đúng số đó. */
      const decimals = (value) => (String(value).split(".")[1] ?? "").length;
      if (decimals(question.expected) > 2) {
        failures.push(`${label}: đáp số ${question.expected} có quá hai chữ số thập phân, cần làm tròn và ghi dung sai.`);
      }
    }
  }

  /* Chủ đề phải khớp với bài, không lạc sang bài khác. */
  const expectedTopic = question.lessonId !== null ? lessonTopics.get(question.lessonId) : null;
  if (question.lessonId !== null && expectedTopic && !topicMatchesLesson(question.topic, question.lessonId)) {
    failures.push(`${label}: chủ đề “${question.topic}” chưa khớp bài ${question.lessonId} (“${expectedTopic}”).`);
  }

  /* Lời giải không được che đáp án bằng cách lặp lại nguyên văn. */
  if (question.type === "short-answer" && Array.isArray(question.acceptedAnswers)) {
    const answer = normalize(question.acceptedAnswers[0]);
    if (answer && normalize(question.explanation).includes(answer)) {
      failures.push(`${label}: lời giải nhắc lại nguyên văn đáp án mẫu.`);
    }
  }

  if (question.type === "data-interpretation") {
    const table = question.table ?? {};
    const columns = Array.isArray(table.columns) ? table.columns : [];
    const rows = Array.isArray(table.rows) ? table.rows : [];
    if (!columns.length || !rows.length || rows.some((row) => row.length !== columns.length)) {
      failures.push(`${label}: bảng số liệu không đồng nhất số cột.`);
    }
  }

  if (question.type === "map-reading") {
    const places = question.map?.places ?? [];
    if (!places.length || places.some((place) => place.x < 0 || place.x > 100 || place.y < 0 || place.y > 100)) {
      failures.push(`${label}: toạ độ địa điểm phải nằm trong 0–100.`);
    }
  }
});

/* Bài học phải có ít nhất một câu đã duyệt để mở phòng luyện. */
const published = bank.filter((question) => question.reviewStatus === "published");
const covered = new Set(published.map((question) => question.lessonId).filter((id) => id !== null));
for (const lesson of lessons) {
  if (!covered.has(lesson.id)) failures.push(`Bài ${lesson.id}: chưa có câu hỏi đã duyệt.`);
}

/* Câu lý thuyết và tính toán mẫu trong source.json. */
source.qTheory.forEach((question, index) => {
  const label = `Lý thuyết ${index + 1}`;
  if (!String(question.q ?? "").trim() || !String(question.why ?? "").trim()) failures.push(`${label}: thiếu câu hỏi hoặc lời giải.`);
  if (!Array.isArray(question.o) || question.o.length < 2) failures.push(`${label}: cần ít nhất hai lựa chọn.`);
  if (!Number.isInteger(question.a) || question.a < 0 || question.a >= (question.o?.length ?? 0)) {
    failures.push(`${label}: chỉ số đáp án không hợp lệ.`);
  }
});

source.qCalc.forEach((question, index) => {
  const label = `Tính toán ${index + 1}`;
  if (!String(question.q ?? "").trim() || !String(question.why ?? "").trim()) failures.push(`${label}: thiếu câu hỏi hoặc lời giải.`);
  if (!Number.isFinite(question.answer)) failures.push(`${label}: đáp án không phải số.`);
  if (!Number.isFinite(question.tolerance) || question.tolerance < 0) failures.push(`${label}: dung sai không hợp lệ.`);
  if (!String(question.unit ?? "").trim()) failures.push(`${label}: thiếu đơn vị.`);
});

if (failures.length) {
  console.error(failures.map((failure) => `✗ ${failure}`).join("\n"));
  console.error(`\n${failures.length} lỗi nội dung.`);
  process.exit(1);
}

const byType = bank.reduce((counts, question) => {
  counts[question.type] = (counts[question.type] ?? 0) + 1;
  return counts;
}, {});

console.log(`Nội dung hợp lệ: ${lessons.length} bài học, ${bank.length} câu hỏi (${published.length} đã duyệt).`);
console.log(`Theo dạng: ${Object.entries(byType).map(([type, count]) => `${type} ${count}`).join(" · ")}.`);
console.log(`Độ phủ: ${covered.size}/${lessons.length} bài có câu hỏi đã duyệt.`);
