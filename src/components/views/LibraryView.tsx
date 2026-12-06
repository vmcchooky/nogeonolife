"use client";

import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/Icon";
import { appendix, formulas, lessonById, lessons, regions } from "@/lib/content";
import type { Formula, Mission, Region, StudentProgress } from "@/lib/types";
import { LessonBody } from "@/components/LessonBody";
import { SpeechFab } from "@/components/SpeechFab";
import { FormulaDiagram, type DiagramId } from "@/components/FormulaDiagram";

/** Mục công thức nào có sơ đồ trực quan đi kèm (theo mã đầu tên mục). */
const SECTION_DIAGRAMS: Record<string, DiagramId> = {
  A3: "keyword-ops",
  B3: "pie-chart",
  C1: "timezone",
  C2: "map-scale",
  D3: "mountain-temp",
  E1: "pop-density",
  F2: "trade-balance",
};

type ParsedFormula =
  | { kind: "expr"; text: string; movedNote: string }
  | { kind: "frac"; left: string; num: string; den: string; suffix: string; movedNote: string };

function capitalize(text: string) {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

/**
 * Tử số "sạch": ngoặc phải cân bằng, và ngoài ngoặc không có +, −, ;
 * (phép tính nằm TRONG ngoặc đơn — vd "(A − B)" — vẫn là một tử số đúng).
 */
function numeratorIsClean(num: string): boolean {
  let depth = 0;
  for (const ch of num) {
    if (ch === "(") depth += 1;
    else if (ch === ")") {
      depth -= 1;
      if (depth < 0) return false;
    } else if (depth === 0 && (ch === "+" || ch === "−" || ch === ";")) return false;
  }
  return depth === 0;
}

/** Tách biểu thức ghép thành từng dòng theo ; và ⇒ (⇒ giữ ở đầu dòng). */
function splitLines(text: string): string[] {
  const out: string[] = [];
  for (const segment of text.split(/\s*;\s*/)) {
    segment.split(/\s*⇒\s*/).forEach((part, i) => {
      const trimmed = part.trim();
      if (trimmed) out.push(i > 0 ? `⇒ ${trimmed}` : trimmed);
    });
  }
  return out.length > 0 ? out : [text];
}

/** Bóc một chú thích ngoặc đơn ở cuối biểu thức (chứa :, ; hoặc "hoặc") xuống note. */
function stripTrailingNote(expr: string): { text: string; movedNote: string } {
  const match = expr.match(/\s*\(([^()]*(?::|;|hoặc)[^()]*)\)\s*$/i);
  if (!match) return { text: expr, movedNote: "" };
  return { text: expr.slice(0, match.index).trim(), movedNote: capitalize(match[1].trim()) };
}

/**
 * Chỉ những công thức THẬT SẠCH mới tách thành phân số: tử số không chứa
 * +, −, dấu ngoặc hay dấu chấm phẩy; mẫu số là một cụm ngắn. Mọi công
 * thức phức tạp hoặc kèm văn bản giữ nguyên dạng biểu thức một dòng —
 * thà một dòng đúng còn hơn phân số sai bản chất toán học. Phần đuôi
 * không phải phép nhân thuần (× 100) bị đẩy xuống note.
 */
function parseFormula(expr: string): ParsedFormula {
  if (expr.includes("√") || expr.includes("≥") || expr.includes("≤")) {
    const { text, movedNote } = stripTrailingNote(expr);
    return { kind: "expr", text, movedNote };
  }
  const div = expr.indexOf("÷");
  if (div < 0) {
    const { text, movedNote } = stripTrailingNote(expr);
    return { kind: "expr", text, movedNote };
  }
  const before = expr.slice(0, div).trim();
  // Công thức ghép (nhiều mệnh đề nối bằng ; hoặc ⇒) không tách phân số.
  if (before.includes(";") || before.includes("⇒")) {
    const { text, movedNote } = stripTrailingNote(expr);
    return { kind: "expr", text, movedNote };
  }
  let left = "";
  let num = before;
  const eq = before.lastIndexOf("=");
  if (eq >= 0) {
    left = before.slice(0, eq + 1).trim();
    num = before.slice(eq + 1).trim();
  }
  if (!num || !numeratorIsClean(num)) {
    const { text, movedNote } = stripTrailingNote(expr);
    return { kind: "expr", text, movedNote };
  }
  const after = expr.slice(div + 1).trim();
  const stop = after.search(/\s×\s|\s\+\s|\s−\s|\s-\s|;|\(/);
  const den = (stop < 0 ? after : after.slice(0, stop)).trim();
  let rest = stop < 0 ? "" : after.slice(stop).trim();
  // Phía sau mẫu số còn một phép ÷ nữa -> cấu trúc lồng, giữ nguyên dòng.
  if (!den || /[+−×]/.test(den) || rest.includes("÷")) {
    const { text, movedNote } = stripTrailingNote(expr);
    return { kind: "expr", text, movedNote };
  }
  // Hậu tố: giữ "× 100" / "× 1000" thuần trong khung, phần còn lại xuống note.
  let suffix = "";
  const mult = rest.match(/^×\s*[\d.,]+%?\s*/);
  if (mult) {
    suffix = mult[0].trim();
    rest = rest.slice(mult[0].length).trim();
  }
  let movedNote = "";
  if (rest) {
    movedNote = rest.startsWith("(") && rest.endsWith(")") ? rest.slice(1, -1).trim() : rest;
    movedNote = capitalize(movedNote);
  }
  return { kind: "frac", left, num, den, suffix, movedNote };
}

/** Một dòng bảng công thức cũ → một thẻ công thức trực quan. */
function FormulaRowCard({ row }: { row: string[] }) {
  const [title, formula, extraRaw] = row;
  if (formula === undefined) return null;

  // Bảng 2 cột (bước làm bài, từ khóa): tiêu đề + đoạn nội dung.
  if (extraRaw === undefined) {
    return (
      <div className="fcard">
        <b className="fcard__title">{title}</b>
        <p className="fcard__body">{formula}</p>
      </div>
    );
  }

  const extra = extraRaw.trim();
  const isRef = /^[A-G]\d(,\s*[A-G]\d)?$/.test(extra);
  const pill = !extra ? null : isRef ? `Mục ${extra}` : extra.length <= 16 ? extra : null;
  const parsed = parseFormula(formula);
  const note = [pill ? null : extra || null, parsed.movedNote || null].filter(Boolean).join(" · ") || null;

  return (
    <div className="fcard">
      <div className="fcard__head">
        <b className="fcard__title">{title}</b>
        {pill && <span className="fcard__unit">{pill}</span>}
      </div>
      {parsed.kind === "frac" ? (
        <div className="fcard__formula">
          <span className="frac">
            {parsed.left && <span className="frac__left">{parsed.left}</span>}
            <span className="frac__stack">
              <span className="frac__num">{parsed.num}</span>
              <span className="frac__den">{parsed.den}</span>
            </span>
            {parsed.suffix && <span className="frac__suffix">{parsed.suffix}</span>}
          </span>
        </div>
      ) : (
        (() => {
          const lines = splitLines(parsed.text);
          const isLong = lines.length > 1 || parsed.text.length > 70;
          return (
            <div className={`fcard__formula ${isLong ? "is-long" : ""}`}>
              {lines.length > 1
                ? lines.map((line, i) => (
                    <span className="fcard__line" key={i}>{line}</span>
                  ))
                : <span>{parsed.text}</span>}
            </div>
          );
        })()
      )}
      {note && <p className="fcard__note">{note}</p>}
    </div>
  );
}

type LibraryTab = "lessons" | "formulas";
type LessonMode = "read" | "mission";

type Props = {
  progress: StudentProgress;
  selectedLessonId: number;
  region: Region;
  search: string;
  tab: LibraryTab;
  formulaIndex: number;
  lessonMode: LessonMode;
  mission?: Mission;
  missionChoice: number | null;
  missionSubmitted: boolean;
  onSelectLesson: (lessonId: number) => void;
  onSearch: (value: string) => void;
  onTab: (tab: LibraryTab) => void;
  onFormula: (index: number) => void;
  onLessonMode: (mode: LessonMode) => void;
  onChooseMission: (index: number) => void;
  onSubmitMission: () => void;
  onReadToEnd: (lessonId: number) => void;
  onNote: (value: string) => void;
  onAddHighlight: (text: string) => void;
  onRemoveHighlight: (text: string) => void;
};

function lessonShortName(name: string) {
  return name.replace(/^Bài \d+ · /, "");
}

function formulaGroupName(name: string) {
  // Bỏ cả tiền tố "Địa lí" lặp ở 4/7 nhóm — đang ở trang Công thức nên thừa.
  return name.replace(/^[A-G] · /, "").replace(/^Địa lí /, "").replace(/^./, (ch) => ch.toUpperCase());
}

function formulaSecTitle(title?: string) {
  return (title ?? "").replace(/^[A-G]\d+\.\s*/, "");
}

/** Icon nét mảnh cho 7 nhóm công thức A–G, vẽ theo đúng thứ tự nhóm. */
/* Icon diễn giải nhỏ dưới tên thẻ: hai tông như bản mẫu anh gửi —
   nét xám (--muted) và nét nhấn xanh #355982 (màu nhấn duy nhất của app,
   nên vệt đỏ của nhiệt kế trong bản mẫu cũng về xanh). Nhãn hiện thành
   tooltip khi di chuột; trên cảm ứng, chạm vào thẻ là thấy các mục. */
const GROUP_MINIS: { label: string; body: ReactNode }[][] = [
  // A · Quy đổi đơn vị và lưu ý chung
  [
    { label: "Các bước làm bài tập tính toán", body: <Fragment><path d="M9 6h11M9 12h11M9 18h11" /><path className="fm-a" d="M3.5 6.5 5 8 7.5 5.5M3.5 12.5 5 14l2.5-2.5M3.5 18.5 5 20l2.5-2.5" /></Fragment> },
    { label: "Đơn vị quy đổi", body: <Fragment><rect x="3" y="8" width="18" height="8" rx="2" /><path className="fm-a" d="M7 8v3M12 8v4M17 8v3" /></Fragment> },
  ],
  // B · Công thức chung
  [
    { label: "Tỉ lệ %, cơ cấu, tỉ trọng", body: <Fragment><path d="M21.21 15.89A10 10 0 1 1 8 2.83" /><path className="fm-a fm-fill" d="M22 12A10 10 0 0 0 12 2v10z" /></Fragment> },
    { label: "Tốc độ tăng trưởng, tăng/giảm", body: <Fragment><path d="M3 20h18" /><path className="fm-a" d="M4 15l5-5 4 3 7-8" /><path className="fm-a" d="M16 5h4v4" /></Fragment> },
  ],
  // C · Địa lí trái đất và bản đồ
  [
    { label: "Múi giờ", body: <Fragment><circle cx="12" cy="12" r="9" /><path className="fm-a" d="M12 7v5l3 2" /></Fragment> },
    { label: "Tỉ lệ bản đồ và khoảng cách", body: <Fragment><circle className="fm-a" cx="6" cy="18" r="2.5" /><circle className="fm-a" cx="18" cy="6" r="2.5" /><path strokeDasharray="2.5 2.5" d="M8 16l8-8" /></Fragment> },
  ],
  // D · Địa lí tự nhiên
  [
    { label: "Nhiệt độ", body: <Fragment><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" /><circle className="fm-a fm-fill-solid" cx="11.5" cy="17.5" r="2" /><path className="fm-a" d="M11.5 10v5.5" /></Fragment> },
    { label: "Lượng mưa, cân bằng ẩm", body: <Fragment><path className="fm-a fm-fill" d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" /></Fragment> },
  ],
  // E · Địa lí dân cư – xã hội
  [
    { label: "Dân số và mật độ dân số", body: <Fragment><circle className="fm-a" cx="9" cy="7" r="3" /><path className="fm-a" d="M3 19a6 6 0 0 1 12 0" /><circle cx="16.5" cy="8.5" r="2.25" /><path d="M16 14.5a4.5 4.5 0 0 1 5 4.5" /></Fragment> },
    { label: "Sinh, tử và gia tăng tự nhiên", body: <Fragment><path className="fm-a" d="M8 19V5M4.5 8.5 8 5l3.5 3.5" /><path d="M16 5v14M12.5 15.5 16 19l3.5-3.5" /></Fragment> },
  ],
  // F · Địa lí kinh tế
  [
    { label: "Chỉ tiêu bình quân đầu người", body: <Fragment><circle cx="8" cy="7" r="3" /><path d="M3 19a5 5 0 0 1 10 0" /><path className="fm-a" d="M16 19v-5M20 19v-9" /></Fragment> },
    { label: "Ngoại thương (xuất – nhập khẩu)", body: <Fragment><path className="fm-a" d="M4 9h16M16 5l4 4-4 4" /><path d="M20 15H4M8 11l-4 4 4 4" /></Fragment> },
  ],
  // G · Bảng tra nhanh — không có icon diễn giải
  [],
];

/* Tên thẻ có dấu hai chấm (nhóm B) ngắt theo cụm: phần sau dấu ":"
   xuống dòng riêng, không xé giữa cụm từ như "tỉ lệ". */
function cardTitle(name: string): ReactNode {
  const cut = name.indexOf(": ");
  if (cut < 0) return name;
  return (
    <>
      {name.slice(0, cut + 1)}
      <span className="fhub-card__tail">{name.slice(cut + 2)}</span>
    </>
  );
}

function FormulaMinis({ index }: { index: number }) {
  const minis = GROUP_MINIS[index] ?? [];
  return (
    <span className="fhub-minis" aria-hidden="true">
      {minis.map((mini) => (
        <span key={mini.label} className="fhub-mini">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            {mini.body}
          </svg>
          <span className="fhub-mini__tip">{mini.label}</span>
        </span>
      ))}
    </span>
  );
}

function FormulaGroupIcon({ index }: { index: number }) {
  const paths = [
    // A · Quy đổi đơn vị — hai mũi tên đổi chiều
    <Fragment key="a"><path d="M4 7h13" /><path d="m13 3 4 4-4 4" /><path d="M20 17H7" /><path d="m11 21-4-4 4-4" /></Fragment>,
    // B · Công thức chung — phần trăm
    <Fragment key="b"><path d="M19 5 5 19" /><circle cx="7.5" cy="7.5" r="2.5" /><circle cx="16.5" cy="16.5" r="2.5" /></Fragment>,
    // C · Trái đất và bản đồ — địa cầu
    <Fragment key="c"><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3c2.5 2.6 3.9 5.7 3.9 9s-1.4 6.4-3.9 9c-2.5-2.6-3.9-5.7-3.9-9S9.5 5.6 12 3Z" /></Fragment>,
    // D · Tự nhiên — núi và mặt trời
    <Fragment key="d"><circle cx="17.5" cy="5.5" r="2" /><path d="M2.5 20 9 9.5l4 5.5 3-3.5L21.5 20Z" /></Fragment>,
    // E · Dân cư – xã hội — nhóm người
    <Fragment key="e"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></Fragment>,
    // F · Kinh tế — cột biểu đồ
    <Fragment key="f"><path d="M3 3v18h18" /><path d="M8 17v-5" /><path d="M13 17V8" /><path d="M18 17v-8" /></Fragment>,
    // G · Tra nhanh — tia chớp
    <Fragment key="g"><path d="M13 2 4.5 13.5H11L9.8 22l8.7-11.5H12Z" /></Fragment>,
  ];
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[index] ?? paths[1]}
    </svg>
  );
}

export function LibraryView(props: Props) {
  const {
    progress, selectedLessonId, search, tab, formulaIndex, lessonMode,
    mission, missionChoice, missionSubmitted,
  } = props;

  const [indexOpen, setIndexOpen] = useState(false);
  const [sheetIndex, setSheetIndex] = useState<number | null>(null);
  const [selectionActive, setSelectionActive] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const readerRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const firedRef = useRef<number | null>(null);
  const completeRef = useRef(props.onReadToEnd);

  const lesson = lessonById.get(selectedLessonId) ?? lessons[0];
  const done = progress.completedLessons.includes(lesson.id);

  useEffect(() => {
    completeRef.current = props.onReadToEnd;
  });

  // Vế đọc của điều kiện hoàn thành: đọc tới cuối trang ( chân trang
  // vào khung nhìn ) là xong bài — không còn nút bấm tay. Phụ lục
  // ( id 0 ) là tài liệu tra cứu nên không tính.
  useEffect(() => {
    if (tab !== "lessons" || lessonMode !== "read" || done || lesson.id === 0) return;
    const el = endRef.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting) && firedRef.current !== lesson.id) {
        firedRef.current = lesson.id;
        completeRef.current(lesson.id);
      }
    }, { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, [tab, lessonMode, done, lesson.id]);

  // Chuyển bài: mục đang chọn tự trượt vào giữa khung menu cho dễ thấy.
  useEffect(() => {
    const container = scrollRef.current;
    const active = container?.querySelector<HTMLElement>(".lesson-link.is-active");
    if (!container || !active) return;
    const delta = active.getBoundingClientRect().top - container.getBoundingClientRect().top;
    container.scrollBy({ top: delta - (container.clientHeight - active.clientHeight) / 2, behavior: "smooth" });
  }, [lesson.id]);
  // Ngăn kéo công thức: khóa cuộn nền, Esc đóng.
  useEffect(() => {
    if (sheetIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSheetIndex(null);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [sheetIndex]);

  const notes = progress.notes[lesson.id] ?? "";
  const highlights = progress.highlights[lesson.id] ?? [];
  const sheetFormula = sheetIndex !== null ? formulas[sheetIndex] : null;
  const query = search.trim().toLocaleLowerCase("vi");

  // Tìm trong công thức: khớp tên nhóm, tên mục và cả nội dung bảng.
  const formulaResults = (() => {
    if (tab !== "formulas" || !query) return [];
    const out: { groupIndex: number; groupName: string; title: string }[] = [];
    formulas.forEach((group, groupIndex) => {
      group.secs.forEach((section) => {
        const haystack = `${group.name} ${section.t ?? ""} ${section.note ?? ""} ${section.rows.flat().join(" ")}`.toLocaleLowerCase("vi");
        if (haystack.includes(query)) {
          out.push({ groupIndex, groupName: formulaGroupName(group.name), title: formulaSecTitle(section.t) || formulaGroupName(group.name) });
        }
      });
    });
    return out;
  })();

  function openFormulaSheet(index: number) {
    setSheetIndex(index);
    props.onFormula(index);
  }

  const sheetBodyRef = useRef<HTMLDivElement>(null);

  function jumpToSection(index: number) {
    sheetBodyRef.current
      ?.querySelectorAll(".formula-section")[index]
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* Chỉ tính lại khi từ khóa tìm kiếm đổi — trước đây chạy lại (kèm
     lowercase toàn bộ tên bài) theo mọi lần render của cả app. */
  const visibleRegions = useMemo(
    () =>
      regions
        .map((item) => ({
          region: item,
          lessons: item.lessonIds
            .map((id) => lessonById.get(id))
            .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
            .filter((entry) => !query || `${entry.name} ${entry.title} ${entry.group}`.toLocaleLowerCase("vi").includes(query)),
        }))
        .filter((group) => group.lessons.length > 0),
    [query],
  );

  const visibleCount = visibleRegions.reduce((sum, group) => sum + group.lessons.length, 0);
  const flatIndex = lessons.findIndex((entry) => entry.id === lesson.id);
  const prevLesson = flatIndex > 0 ? lessons[flatIndex - 1] : undefined;
  const nextLesson = flatIndex >= 0 && flatIndex < lessons.length - 1 ? lessons[flatIndex + 1] : undefined;

  function selectLesson(lessonId: number) {
    props.onSelectLesson(lessonId);
    setIndexOpen(false);
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 960px)").matches) {
      window.setTimeout(() => {
        document.querySelector(".reader")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    }
  }

  return (
    <div className="page page--library">
      <div className="library-head">
        <div className={`segmented${tab === "formulas" ? " is-second" : ""}`} role="tablist" aria-label="Khu vực học">
          <span className="segmented__slider" aria-hidden="true" />
          <button
            role="tab"
            aria-selected={tab === "lessons"}
            className={tab === "lessons" ? "is-active" : ""}
            type="button"
            onClick={() => props.onTab("lessons")}
          >
            <Icon name="book-open" size={16} /> Bài học <span>{lessons.length}</span>
          </button>
          <button
            role="tab"
            aria-selected={tab === "formulas"}
            className={tab === "formulas" ? "is-active" : ""}
            type="button"
            onClick={() => props.onTab("formulas")}
          >
            <Icon name="filter" size={16} /> Công thức <span>{formulas.length}</span>
          </button>
        </div>
        <label className="search-field">
          <Icon name="search" size={16} />
          <input
            aria-label={tab === "formulas" ? "Tìm công thức" : "Tìm bài học"}
            placeholder={tab === "formulas" ? "Tìm công thức…" : "Tìm bài học…"}
            value={search}
            onChange={(event) => props.onSearch(event.target.value)}
          />
        </label>
      </div>

      {tab === "lessons" ? (
        <div className="library-grid">
          <aside className={`card lesson-index ${indexOpen ? "is-open" : ""}`}>
            <button
              className="lesson-index__toggle"
              type="button"
              aria-expanded={indexOpen}
              onClick={() => setIndexOpen((value) => !value)}
            >
              <span>Mục lục · {visibleCount} bài</span>
              <Icon name="chevron-down" size={20} />
            </button>
            <div className="lesson-index__collapse">
            <div className="lesson-index__scroll" ref={scrollRef}>
              {visibleRegions.map(({ region: item, lessons: groupLessons }) => {
                const groupDone = item.lessonIds.filter((id) => progress.completedLessons.includes(id)).length;
                return (
                  <section className="lesson-group" key={item.id}>
                    <header>
                      <span>{item.title}</span>
                      <em>{groupDone}/{item.lessonIds.length}</em>
                    </header>
                    {groupLessons.map((entry) => {
                      const entryDone = progress.completedLessons.includes(entry.id);
                      const active = entry.id === lesson.id;
                      return (
                        <button
                          key={entry.id}
                          className={`lesson-link ${active ? "is-active" : ""} ${entryDone ? "is-done" : ""}`}
                          type="button"
                          onClick={() => selectLesson(entry.id)}
                        >
                          <span className="lesson-link__num">
                            {entryDone ? <Icon name="check" size={11} strokeWidth={3.5} /> : String(entry.id).padStart(2, "0")}
                          </span>
                          <span className="lesson-link__copy">{lessonShortName(entry.name)}</span>
                        </button>
                      );
                    })}
                  </section>
                );
              })}
              {appendix && !query && (
                <button className={`lesson-link lesson-link--appendix ${lesson.id === 0 ? "is-active" : ""}`} type="button" onClick={() => selectLesson(0)}>
                  <span className="lesson-link__num"><Icon name="bookmark" size={12} /></span>
                  <span className="lesson-link__copy">Phụ lục · Thuật ngữ</span>
                </button>
              )}
              {visibleRegions.length === 0 && (
                <div className="empty-inline">
                  <Icon name="help" size={18} />
                  <p>Không tìm thấy bài phù hợp với “{search}”.</p>
                </div>
              )}
            </div>
            </div>
          </aside>

          <article className="card reader" key={lesson.id} ref={readerRef}>
            <div className="reader__title">
              <h1>{lessonShortName(lesson.name)}</h1>
            </div>

            <div className="tabs" role="tablist" aria-label="Chế độ học">
              <button role="tab" aria-selected={lessonMode === "read"} className={lessonMode === "read" ? "is-active" : ""} type="button" onClick={() => props.onLessonMode("read")}>
                <Icon name="book-open" size={15} /> Nội dung
              </button>
              <button role="tab" aria-selected={lessonMode === "mission"} className={lessonMode === "mission" ? "is-active" : ""} type="button" onClick={() => props.onLessonMode("mission")}>
                <Icon name="compass" size={15} /> Nhiệm vụ
                {mission && (
                  <span className="tabs__badge">
                    {mission.kind === "map" ? "BẢN ĐỒ" : mission.kind === "data" ? "SỐ LIỆU" : "DẤU MỐC"}
                  </span>
                )}
              </button>
            </div>

            {lessonMode === "read" ? (
              <div className="reader__body">
                <LessonBody
                  html={lesson.html}
                  highlights={highlights}
                  onAddHighlight={props.onAddHighlight}
                  onRemoveHighlight={props.onRemoveHighlight}
                  onSelectionActiveChange={setSelectionActive}
                />

                <section className="note-card">
                  <div className="note-card__head">
                    <span className="note-card__icon"><Icon name="notebook" size={15} /></span>
                    <b>Ghi chú</b>
                    <small>{notes.length} ký tự</small>
                  </div>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(event) => props.onNote(event.target.value)}
                    aria-label="Ghi chú của bạn"
                  />
                </section>

                <div className="reader__foot" ref={endRef}>
                  <button className="button button--outline" type="button" onClick={() => props.onLessonMode("mission")} disabled={!mission}>
                    <Icon name="compass" size={15} /> Thử nhiệm vụ
                  </button>
                  <div className="reader__nav">
                    {prevLesson && <button className="icon-text" type="button" onClick={() => selectLesson(prevLesson.id)}><Icon name="arrow-left" size={14} /> Bài trước</button>}
                    {nextLesson && <button className="icon-text" type="button" onClick={() => selectLesson(nextLesson.id)}>Bài sau <Icon name="arrow-right" size={14} /></button>}
                  </div>
                </div>
              </div>
            ) : mission ? (
              <MissionPanel
                mission={mission}
                selected={missionChoice}
                submitted={missionSubmitted}
                onChoose={props.onChooseMission}
                onSubmit={props.onSubmitMission}
                onContinue={nextLesson ? () => selectLesson(nextLesson.id) : undefined}
              />
            ) : (
              <div className="empty-state">
                <Icon name="help" size={22} />
                <b>Bài phụ lục là tài liệu tra cứu</b>
              </div>
            )}

            {lessonMode === "read" && (
              <SpeechFab
                lessonId={lesson.id}
                suppressed={selectionActive}
                getText={() => {
                  const rich = readerRef.current?.querySelector<HTMLElement>(".rich");
                  const body = rich?.innerText ?? "";
                  return `${lessonShortName(lesson.name)}. ${body}`;
                }}
              />
            )}
          </article>
        </div>
      ) : (
        <div className="fhub">
          {query ? (
            <div className="fhub-results">
              {formulaResults.length > 0 ? (
                formulaResults.map((result) => (
                  <button
                    key={`${result.groupIndex}-${result.title}`}
                    className="fhub-result"
                    type="button"
                    onClick={() => openFormulaSheet(result.groupIndex)}
                  >
                    <b>{result.title}</b>
                    <span>{result.groupName}</span>
                    <Icon name="chevron-right" size={14} />
                  </button>
                ))
              ) : (
                <p className="fhub-empty">Không tìm thấy công thức phù hợp.</p>
              )}
            </div>
          ) : (
            <div className="fhub-grid">
              {formulas.map((item: Formula, index: number) => (
                <button
                  key={item.name}
                  className={`fhub-card ${index === formulaIndex ? "is-marked" : ""}`}
                  type="button"
                  onClick={() => openFormulaSheet(index)}
                >
                  <span className="fhub-card__icon">
                    <FormulaGroupIcon index={index} />
                  </span>
                  <b>{cardTitle(formulaGroupName(item.name))}</b>
                  <FormulaMinis index={index} />
                </button>
              ))}
            </div>
          )}

          {sheetFormula && sheetIndex !== null && createPortal(
            <div className="fsheet" role="dialog" aria-modal="true" aria-label={formulaGroupName(sheetFormula.name)}>
              <div className="fsheet__backdrop" onClick={() => setSheetIndex(null)} />
              <div className="fsheet__panel">
                <div className="fsheet__handle" aria-hidden="true" />
                <header className="fsheet__head">
                  <span className="fhub-card__icon">
                    <FormulaGroupIcon index={sheetIndex} />
                  </span>
                  <b>{formulaGroupName(sheetFormula.name)}</b>
                  <button className="fsheet__close" type="button" aria-label="Đóng" onClick={() => setSheetIndex(null)}>
                    <Icon name="close" size={17} />
                  </button>
                </header>
                {sheetFormula.secs.length >= 2 && (
                  <nav className="fsheet__jump" aria-label="Nhảy tới mục">
                    {sheetFormula.secs.map((section, index) => (
                      <button key={index} type="button" onClick={() => jumpToSection(index)}>
                        {section.t}
                      </button>
                    ))}
                  </nav>
                )}
                <div className="fsheet__body" ref={sheetBodyRef}>
                  {sheetFormula.secs.map((section, index) => {
                    const diagramId = section.t ? SECTION_DIAGRAMS[section.t.slice(0, 2)] : undefined;
                    return (
                      <article className="formula-section" key={`${section.t ?? "section"}-${index}`}>
                        {section.t && <h3>{section.t}</h3>}
                        {section.note && <p className="formula-note">{section.note}</p>}
                        {diagramId && (
                          <div className="fdiagram-wrap">
                            <FormulaDiagram id={diagramId} />
                          </div>
                        )}
                        {/* A3: sơ đồ keyword-ops đã nói đủ, không lặp lại bằng thẻ chữ.
                            A1/A2: gom vào một thẻ chung có kẻ ngang, tránh "thẻ hóa" từng dòng ngắn. */}
                        {section.t?.slice(0, 2) === "A3" ? null : ["A1", "A2"].includes(section.t?.slice(0, 2) ?? "") ? (
                          <div className="fgroup">
                            {section.rows.slice(1).map((row, rowIndex) => {
                              // Dòng quy đổi: mỗi vế đẳng thức nối bằng " ; " xuống một dòng riêng.
                              const formulaLines = row[2] !== undefined ? row[1].split(/\s*;\s*/) : [row[1]];
                              const noteLines = row[2]?.trim() ? row[2].split(/\s*;\s*/) : [];
                              return (
                                <div className="frow" key={rowIndex}>
                                  <b>{row[0]}</b>
                                  <span className={row[2] !== undefined ? "frow__formula" : undefined}>
                                    {formulaLines.map((line, lineIndex) => (
                                      <span className="frow__line" key={lineIndex}>{line}</span>
                                    ))}
                                  </span>
                                  {noteLines.length > 0 && (
                                    <small>
                                      {noteLines.map((line, lineIndex) => (
                                        <span className="frow__line" key={lineIndex}>{line}</span>
                                      ))}
                                    </small>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="fcards">
                            {section.rows.slice(1).map((row, rowIndex) => (
                              <FormulaRowCard key={rowIndex} row={row} />
                            ))}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>, document.body)}
        </div>
      )}
    </div>
  );
}

function MissionPanel({ mission, selected, submitted, onChoose, onSubmit, onContinue }: {
  mission: Mission;
  selected: number | null;
  submitted: boolean;
  attempts?: number;
  onChoose: (index: number) => void;
  onSubmit: () => void;
  onContinue?: () => void;
}) {
  const correct = selected === mission.answer;
  return (
    <div className="mission">
      <div className={`mission__visual mission__visual--${mission.kind}`}>
        <div className="mission__visual-head">
          <span><Icon name="pin" size={13} /> {mission.visualTitle}</span>
        </div>
        <div className="mission__visual-body">
          {mission.visualItems.map((item, index) => (
            <span key={item} className="mission__chip" style={{ animationDelay: `${index * 80}ms` }}>{item}</span>
          ))}
        </div>
      </div>

      <div className="mission__body">
        <h2>{mission.prompt}</h2>
        <div className={`mission__options ${submitted ? "is-submitted" : ""}`}>
          {mission.options.map((option, index) => {
            const isCorrect = submitted && index === selected && selected === mission.answer;
            const isWrong = submitted && index === selected && selected !== mission.answer;
            return (
              <button
                key={option}
                type="button"
                className={`option ${selected === index ? "is-selected" : ""} ${isCorrect ? "is-correct" : ""} ${isWrong ? "is-wrong" : ""}`}
                aria-pressed={selected === index}
                disabled={submitted}
                onClick={() => onChoose(index)}
              >
                <span className="option__letter">{String.fromCharCode(65 + index)}</span>
                <span>{option}</span>
                {isCorrect && <Icon name="check-circle" size={17} />}
                {isWrong && <Icon name="close" size={16} />}
              </button>
            );
          })}
        </div>

        {submitted ? (
          <div className={`feedback ${correct ? "is-correct" : "is-wrong"}`}>
            {correct ? (
              <b className="feedback__title"><span className="feedback__face"><Icon name="face-wink" size={44} strokeWidth={2.6} /></span> Chính xác.</b>
            ) : (
              <b className="feedback__title"><span className="feedback__face"><Icon name="face-x" size={44} strokeWidth={2.1} /></span> Cùng xem lại nhé.</b>
            )}
            <p>{mission.explanation}</p>
            <div className="feedback__foot">
              {correct ? (
                <>
                  <span>+6 điểm khám phá</span>
                  {onContinue && (
                    <button className="feedback__next" type="button" onClick={onContinue} aria-label="Đi tiếp" title="Đi tiếp">
                      <Icon name="arrow-right" size={16} />
                    </button>
                  )}
                </>
              ) : (
                <button className="button button--small button--outline feedback__retry" type="button" onClick={() => onChoose(-1)} aria-label="Thử lại" title="Thử lại">
                  <Icon name="rotate" size={15} />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="mission__submit">
            <button className="button button--forest" type="button" disabled={selected == null} onClick={onSubmit}>
              Kiểm tra <Icon name="arrow-right" size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
