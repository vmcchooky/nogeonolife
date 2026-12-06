/* Đọc bài học bằng Web Speech API (speechSynthesis).
   Chọn giọng nữ tiếng Việt tốt nhất mà trình duyệt/thiết bị có,
   đọc theo từng đoạn ngắn để tránh lỗi treo của Chrome với câu dài. */

const FEMALE_HINTS = ["hoaimy", "hoài my", "hoai my", "linh", "female", "nữ", "google tiếng việt"];
const MALE_HINTS = ["namminh", "nam minh", "male", "nam", "cuong", "cường"];

export function pickVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const vi = voices.filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith("vi"));
  const pool = vi.length ? vi : voices;
  const scored = pool.map((voice) => {
    const name = voice.name.toLowerCase();
    let score = 0;
    if (voice.lang.toLowerCase().replace("_", "-") === "vi-vn") score += 40;
    else if (name.includes("viet")) score += 25;
    if (FEMALE_HINTS.some((hint) => name.includes(hint))) score += 30;
    if (MALE_HINTS.some((hint) => name.includes(hint))) score -= 30;
    if (name.includes("natural") || name.includes("neural")) score += 8;
    if (voice.localService) score += 2;
    return { voice, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0].voice;
}

/* Tách văn bản thành các đoạn ~160 ký tự theo ranh giới câu/đoạn. */
export function chunkText(text: string): string[] {
  const clean = text.replace(/[ \t]+/g, " ").replace(/\n{2,}/g, "\n").trim();
  if (!clean) return [];
  const sentences = clean
    .split(/(?<=[.!?…])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    if (sentence.length > 200) {
      if (current) { chunks.push(current); current = ""; }
      let rest = sentence;
      while (rest.length > 200) {
        const cut = rest.lastIndexOf(" ", 190);
        const at = cut > 60 ? cut : 190;
        chunks.push(rest.slice(0, at).trim());
        rest = rest.slice(at).trim();
      }
      current = rest;
      continue;
    }
    if (current && current.length + sentence.length + 1 > 180) {
      chunks.push(current);
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export type SpeechState = "idle" | "playing" | "paused";

/* Lùi về đầu từ gần nhất tại/vị trí trước mốc đã nghe. */
function snapToWordStart(chunk: string, offset: number): number {
  if (offset <= 0) return 0;
  const at = chunk.lastIndexOf(" ", offset);
  return at > 0 ? at + 1 : 0;
}

export class LessonSpeaker {
  private chunks: string[] = [];
  private index = 0;
  private offset = 0;
  private voice: SpeechSynthesisVoice | null = null;
  private generation = 0;
  state: SpeechState = "idle";
  onStateChange: (state: SpeechState) => void = () => {};

  constructor() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const load = () => { this.voice = pickVoice(window.speechSynthesis.getVoices()); };
      load();
      window.speechSynthesis.addEventListener?.("voiceschanged", load);
    }
  }

  private setState(next: SpeechState) {
    this.state = next;
    this.onStateChange(next);
  }

  toggle(text: string) {
    if (!("speechSynthesis" in window)) return;
    if (this.state === "playing") {
      this.pause();
      return;
    }
    if (this.state === "paused") {
      this.playCurrent();
      return;
    }
    this.start(text);
  }

  start(text: string) {
    if (!("speechSynthesis" in window)) return;
    const chunks = chunkText(text);
    if (!chunks.length) return;
    this.chunks = chunks;
    this.index = 0;
    this.offset = 0;
    this.playCurrent();
  }

  /* Phát lại từ đầu bài (bấm giữ nút). */
  restart(text: string) {
    this.start(text);
  }

  /* KHÔNG dùng speechSynthesis.pause()/resume(): Chrome và Android hay
     kẹt im lặng sau resume(), nhất là với giọng mạng kiểu Google — bấm
     phát tiếp mà không có tiếng, phải tải lại trang. Thay vào đó: dừng
     hẳn nhưng ghi nhớ vị trí (đoạn hiện tại + mốc ký tự nghe được từ sự
     kiện boundary), phát tiếp là đọc lại từ đúng mốc đó. */
  private pause() {
    this.generation += 1;
    window.speechSynthesis.cancel();
    this.setState("paused");
  }

  private playCurrent() {
    this.generation += 1;
    const generation = this.generation;
    window.speechSynthesis.cancel();
    this.setState("playing");
    /* Nghỉ một nhịp sau cancel(): Chrome thỉnh thoảng nuốt mất lệnh
       speak() gọi ngay trong cùng tick với cancel(). */
    window.setTimeout(() => this.speakCurrent(generation), 60);
  }

  private speakCurrent(generation: number) {
    if (generation !== this.generation) return;
    if (this.index >= this.chunks.length) {
      this.offset = 0;
      this.setState("idle");
      return;
    }
    const chunk = this.chunks[this.index];
    const from = snapToWordStart(chunk, this.offset);
    const utterance = new SpeechSynthesisUtterance(chunk.slice(from));
    utterance.lang = "vi-VN";
    if (this.voice) utterance.voice = this.voice;
    utterance.rate = 1;
    utterance.onboundary = (event) => {
      if (generation !== this.generation) return;
      if (typeof event.charIndex === "number") this.offset = from + event.charIndex;
    };
    utterance.onend = () => {
      if (generation !== this.generation) return;
      this.index += 1;
      this.offset = 0;
      this.speakCurrent(generation);
    };
    utterance.onerror = (event) => {
      if (generation !== this.generation) return;
      if (event.error === "interrupted" || event.error === "canceled") return;
      this.setState("idle");
    };
    window.speechSynthesis.speak(utterance);
  }

  stop() {
    this.generation += 1;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    this.index = 0;
    this.offset = 0;
    if (this.state !== "idle") this.setState("idle");
  }
}
