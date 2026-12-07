"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/Icon";
import { RegionIcon } from "@/components/RegionIcon";
import { regions } from "@/lib/content";
import {
  answerLabel, buildSession, difficultyLabels, evaluateResponse, regionQuestionCount,
  responseLabel, trueFalseKey, typeLabels, type PracticeFocus,
} from "@/lib/questions";
import type { PracticeRecord, QuestionResponse, QuizQuestion } from "@/lib/types";
import { AccuracyGauge } from "@/components/AccuracyGauge";
import { RingGauge } from "@/components/RingGauge";

export type PracticeStats = {
  accuracy: number;
  correctAnswers: number;
  totalAnswers: number;
  completedPercent: number;
  completedLessons: number;
  totalLessons: number;
};

export type PracticeRequest = {
  focus: PracticeFocus;
  regionId?: string;
  lessonId?: number;
  nonce: number;
};

type Props = {
  request: PracticeRequest | null;
  stats: PracticeStats;
  onFinish: (records: PracticeRecord[], focus: PracticeFocus) => void;
  onGoHome: () => void;
  onOpenLesson: (lessonId: number) => void;
};

const focusCopy: Record<PracticeFocus, { title: string }> = {
  mixed: { title: "Lượt tổng hợp" },
  skills: { title: "Kỹ năng tính toán" },
  data: { title: "Đọc dữ liệu" },
  region: { title: "Ôn theo chặng" },
};

const modes: { focus: PracticeFocus; title: string; detail: string; icon: IconName }[] = [
  { focus: "mixed", title: "Lượt tổng hợp", detail: "10 câu · Nhiều dạng câu hỏi", icon: "sparkles" },
  { focus: "skills", title: "Tính toán địa lí", detail: "10 câu · Số liệu và công thức", icon: "target" },
  { focus: "data", title: "Đọc dữ liệu", detail: "10 câu · Bảng, bản đồ, tình huống", icon: "map" },
];

function initialResponse(question?: QuizQuestion): QuestionResponse {
  return question && (question.type === "multi" || question.type === "true-false") ? [] : "";
}

function scoreLabel(correct: number, total: number) {
  const ratio = total ? correct / total : 0;
  if (ratio === 1) return { title: "Trọn vẹn một lượt.", note: "Bạn đã đọc đúng cả những chi tiết nhỏ nhất." };
  if (ratio >= 0.8) return { title: "Rất vững vàng.", note: "Chỉ còn vài điểm nhỏ để chạm tới trọn vẹn." };
  if (ratio >= 0.6) return { title: "Nền tảng đã chắc.", note: "Xem lại những câu chưa đúng rồi thử thêm một lượt." };
  if (ratio >= 0.4) return { title: "Đang tìm đúng hướng.", note: "Đọc kỹ phần giải thích — đó là nơi kiến thức nằm lại." };
  return { title: "Một khởi đầu mới.", note: "Không sao cả. Mỗi lượt thử giúp bạn biết mình cần ôn gì." };
}

export function PracticeView({ request, stats, onFinish, onGoHome, onOpenLesson }: Props) {
  /* A request mounts this view under a new key, so the session can be derived
     once in the state initialiser instead of starting it from an effect. */
  const [session, setSession] = useState<QuizQuestion[] | null>(() => (
    request
      ? buildSession({ focus: request.focus, regionId: request.regionId, lessonId: request.lessonId, count: request.lessonId ? 5 : 10 })
      : null
  ));
  const [focus, setFocus] = useState<PracticeFocus>(request?.focus ?? "mixed");
  const [index, setIndex] = useState(0);
  const [response, setResponse] = useState<QuestionResponse>(() => initialResponse(session?.[0]));
  const [checked, setChecked] = useState(false);
  const [records, setRecords] = useState<PracticeRecord[]>([]);
  const [finished, setFinished] = useState(false);
  const [scope, setScope] = useState<{ regionId?: string; lessonId?: number }>({
    regionId: request?.regionId,
    lessonId: request?.lessonId,
  });
  const feedbackRef = useRef<HTMLDivElement>(null);

  /* Sau khi kiểm tra, trượt khung xuống để phần đánh giá hiện trọn trong
     tầm mắt; thanh nút dính ở đáy tự về vị trí ngay dưới phần đánh giá. */
  useEffect(() => {
    if (!checked) return;
    const node = feedbackRef.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "end" });
  }, [checked]);

  const start = useCallback((nextFocus: PracticeFocus, regionId?: string, lessonId?: number) => {
    const pool = buildSession({ focus: nextFocus, regionId, lessonId, count: lessonId ? 5 : 10 });
    setFocus(nextFocus);
    setScope({ regionId, lessonId });
    setSession(pool);
    setIndex(0);
    setResponse(initialResponse(pool[0]));
    setChecked(false);
    setRecords([]);
    setFinished(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const question = session?.[index];
  /* Ngân hàng câu hỏi không đổi trong một phiên — tính một lần. */
  const bankSize = useMemo(
    () => regions.reduce((sum, region) => sum + regionQuestionCount(region.id), 0),
    [],
  );

  function selectOption(id: string) {
    if (checked || !question) return;
    if (question.type === "multi") {
      setResponse((previous) => {
        const values = Array.isArray(previous) ? previous : [];
        return values.includes(id) ? values.filter((value) => value !== id) : [...values, id];
      });
    } else {
      setResponse([id]);
    }
  }

  function check() {
    if (!question || checked) return;
    const value = Array.isArray(response) ? response : String(response);
    if (Array.isArray(value) ? value.length === 0 : !value.trim()) return;
    const correct = evaluateResponse(question, value);
    setRecords((previous) => [
      ...previous,
      { question, response: value, chosenLabel: responseLabel(question, value), correctLabel: answerLabel(question), correct },
    ]);
    setChecked(true);
  }

  function advance() {
    if (!session || !question) return;
    if (index < session.length - 1) {
      const nextQuestion = session[index + 1];
      setIndex(index + 1);
      setResponse(initialResponse(nextQuestion));
      setChecked(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    onFinish(records, focus);
    setFinished(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ----------------------------- result ----------------------------- */
  if (session && finished) {
    const correct = records.filter((record) => record.correct).length;
    const total = records.length || 1;
    const score = Math.round((correct / total) * 10 * 10) / 10;
    const copy = scoreLabel(correct, total);
    const wrongTopics = [...new Set(records.filter((record) => !record.correct).map((record) => record.question.topic))].slice(0, 3);
    return (
      <div className="page page--practice">
        <section className="card result-hero">
          <div className="result-stamp" aria-hidden="true">
            <span>{correct}/{records.length}</span>
            <small>CÂU ĐÚNG</small>
          </div>
          <div className="result-hero__score">
            <div className="score-dial" style={{ ["--score" as string]: `${(correct / total) * 100}%` }}>
              <span><strong>{score}</strong><small>/10</small></span>
            </div>
            <span className="result-hero__badge"><Icon name="trophy" size={14} /> Đã lưu</span>
          </div>
          <div className="result-hero__copy">
            <h1>{copy.title}</h1>
            <p>{copy.note}</p>
            <div className="result-hero__stats">
              <div><b>{correct}<small>/{records.length}</small></b><span>Câu đúng</span></div>
              <div><b>+{correct * 6}<small> XP</small></b><span>Điểm</span></div>
              <div><b>{Math.round((correct / total) * 100)}<small>%</small></b><span>Tỉ lệ đúng</span></div>
            </div>
            <div className="result-hero__actions">
              <button className="button button--forest" type="button" onClick={() => start(focus, scope.regionId, scope.lessonId)}>
                <Icon name="rotate" size={15} /> Lượt mới
              </button>
              <button className="button button--outline" type="button" onClick={onGoHome}>
                Về tổng quan
              </button>
            </div>
            {wrongTopics.length > 0 && (
              <p className="result-hero__hint"><Icon name="help" size={14} /> Xem lại: <b>{wrongTopics.join(" · ")}</b></p>
            )}
          </div>
        </section>

        <section className="card review">
          <div className="section-head">
            <h2>Xem lại bài làm</h2>
            <span className="counter">{records.length} câu</span>
          </div>
          <div className="review__list">
            {records.map((record, recordIndex) => (
              <article className={`review-row ${record.correct ? "is-correct" : "is-wrong"}`} key={`${record.question.id}-${recordIndex}`} style={{ animationDelay: `${Math.min(recordIndex, 8) * 45}ms` }}>
                <span className="review-row__icon" aria-hidden="true">{record.correct ? <Icon name="check" size={13} /> : <Icon name="close" size={13} />}</span>
                <details className="review-row__details" open={!record.correct}>
                  <summary>
                    <b>{recordIndex + 1}. {record.question.prompt}</b>
                    <span className="review-row__toggle">
                      <span className="review-row__toggle-open">Ẩn lời giải</span>
                      <span className="review-row__toggle-closed">Xem lời giải</span>
                      <Icon name="chevron-down" size={15} aria-hidden="true" />
                    </span>
                  </summary>
                  <div className="review-row__body">
                    {record.question.situation && (
                      <p className="review-row__context"><strong>Tình huống:</strong> {record.question.situation}</p>
                    )}
                    {record.question.table && <DataTable table={record.question.table} />}
                    {record.question.map && <SchematicMap map={record.question.map} />}
                    <p>
                      Bạn chọn: <strong>{record.chosenLabel || "Chưa nhập"}</strong>
                      {!record.correct && <> · Đáp án: <strong>{record.correctLabel}</strong></>}
                    </p>
                    <small>{record.question.explanation}</small>
                    {record.question.lessonId && (
                      <button className="text-link review-row__link" type="button" onClick={() => onOpenLesson(record.question.lessonId!)}>
                        <Icon name="book-open" size={13} /> Mở bài liên quan
                      </button>
                    )}
                  </div>
                </details>
              </article>
            ))}
          </div>
        </section>
      </div>
    );
  }

  /* ----------------------------- runner ----------------------------- */
  if (session && question) {
    const selected = Array.isArray(response) ? response : [String(response)];
    const currentRecord = records.length > index ? records[index] : undefined;
    const canCheck = question.type === "true-false"
      ? (question.statements ?? []).every((statement) => selected.some((value) => value.startsWith(`${statement.id}:`)))
      : Array.isArray(response) ? response.length > 0 : Boolean(String(response).trim());
    const isChoice = question.type === "single" || question.type === "multi" || question.type === "mission" || question.type === "scenario" || question.type === "table" || question.type === "map";
    return (
      <div className="page page--quiz">
        <header className="quiz-top">
          <button className="icon-text" type="button" onClick={() => { setSession(null); setFinished(false); }}>
            <Icon name="arrow-left" size={15} /> Rời lượt
          </button>
          <span className="quiz-top__topic"><Icon name="compass" size={13} /> {focusCopy[focus].title}</span>
          <span className="quiz-top__count"><b>{String(index + 1).padStart(2, "0")}</b> / {String(session.length).padStart(2, "0")}</span>
        </header>
        <div
          className="quiz-progress"
          role="progressbar"
          aria-label="Tiến độ lượt luyện tập"
          aria-valuemin={0}
          aria-valuemax={session.length}
          aria-valuenow={index + 1}
          aria-valuetext={`Câu ${index + 1} trên ${session.length}`}
        >
          {session.map((item, itemIndex) => (
            <span key={item.id} className={itemIndex < index ? "is-done" : itemIndex === index ? "is-now" : ""} />
          ))}
        </div>

        <section className="card quiz-card">
          <div className="quiz-card__meta">
            <span className="tag">{typeLabels[question.type]}</span>
            <span className={`tag tag--difficulty tag--${question.difficulty}`}>{difficultyLabels[question.difficulty]}</span>
            <span className="quiz-card__topic">{question.topic}</span>
          </div>

          {question.situation && (
            <div className="scenario">
              <span className="scenario__label">Tình huống</span>
              <p>{question.situation}</p>
            </div>
          )}
          <h1 className="quiz-card__prompt">{question.prompt}</h1>

          {question.table && <DataTable table={question.table} />}
          {question.map && <SchematicMap map={question.map} />}

          {isChoice && (
            <div className={`options ${checked ? "is-submitted" : ""}`}>
              {question.options?.map((option, optionIndex) => {
                const isSelected = selected.includes(option.id);
                const isRight = checked && isSelected && question.correct?.includes(option.id);
                const isWrong = checked && isSelected && !question.correct?.includes(option.id);
                return (
                  <button
                    key={option.id}
                    className={`option ${isSelected ? "is-selected" : ""} ${isRight ? "is-correct" : ""} ${isWrong ? "is-wrong" : ""}`}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={checked}
                    onClick={() => selectOption(option.id)}
                  >
                    <span className="option__letter">{String.fromCharCode(65 + optionIndex)}</span>
                    <span>{option.text}</span>
                    {isRight && <Icon name="check" size={16} />}
                    {isWrong && <Icon name="close" size={16} />}
                  </button>
                );
              })}
            </div>
          )}

          {question.type === "true-false" && (
            <div className="true-false" role="group" aria-label="Chọn Đúng hoặc Sai cho từng nhận định">
              {(question.statements ?? []).map((statement, statementIndex) => {
                const picked = selected.find((value) => value.startsWith(`${statement.id}:`));
                const pickedValue = picked?.endsWith(":T");
                const isRight = checked && picked != null && pickedValue === statement.correct;
                const isWrong = checked && picked != null && pickedValue !== statement.correct;
                return (
                  <div
                    key={statement.id}
                    className={`true-false__row ${isRight ? "is-correct" : ""} ${isWrong ? "is-wrong" : ""}`}
                  >
                    <span className="true-false__index">{String.fromCharCode(65 + statementIndex)}</span>
                    <p>{statement.text}</p>
                    <div className="true-false__actions">
                      {[true, false].map((value) => (
                        <button
                          key={String(value)}
                          type="button"
                          className={`true-false__choice ${picked != null && pickedValue === value ? "is-selected" : ""}`}
                          aria-pressed={picked != null && pickedValue === value}
                          disabled={checked}
                          onClick={() => setResponse((previous) => [
                            ...(Array.isArray(previous) ? previous.filter((item) => !item.startsWith(`${statement.id}:`)) : []),
                            trueFalseKey(statement.id, value),
                          ])}
                        >
                          {value ? "Đúng" : "Sai"}
                        </button>
                      ))}
                    </div>
                    {checked && (
                      <span className="true-false__truth">
                        {isRight ? <><Icon name="check" size={13} /> Chính xác</> : <><Icon name="close" size={13} /> Chưa đúng</>}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {question.type === "numeric" && (
            <div className="answer-input">
              <label htmlFor="numeric-answer">Kết quả của bạn</label>
              <div className="answer-input__row">
                <input
                  id="numeric-answer"
                  inputMode="decimal"
                  value={String(response)}
                  disabled={checked}
                  onChange={(event) => setResponse(event.target.value)}
                  onKeyDown={(event) => { if (event.key === "Enter" && !checked) check(); }}
                  placeholder="Nhập số"
                />
                <span className="answer-input__unit">{question.unit}</span>
              </div>
            </div>
          )}

          {question.type === "short" && (
            <div className="answer-input">
              <label htmlFor="short-answer">Câu trả lời ngắn</label>
              <textarea
                id="short-answer"
                rows={3}
                value={String(response)}
                disabled={checked}
                onChange={(event) => setResponse(event.target.value)}
                placeholder="Viết bằng từ ngữ của bạn…"
              />
            </div>
          )}

          {checked && currentRecord && (
            <div ref={feedbackRef} className={`feedback ${currentRecord.correct ? "is-correct" : "is-wrong"}`}>
              {currentRecord.correct ? (
                <b className="feedback__title"><span className="feedback__face"><Icon name="face-wink" size={44} strokeWidth={2.6} /></span> Chính xác.</b>
              ) : (
                <b className="feedback__title"><span className="feedback__face"><Icon name="face-x" size={44} strokeWidth={2.1} /></span> Chưa đúng — nhưng đây là chỗ để học.</b>
              )}
              <p>{question.explanation}</p>
            </div>
          )}

          <footer className="quiz-card__foot">
            {checked ? (
              <button className="button button--forest" type="button" onClick={advance}>
                {index === session.length - 1 ? "Xem kết quả" : "Câu tiếp"} <Icon name="arrow-right" size={15} />
              </button>
            ) : (
              <button className="button button--forest" type="button" disabled={!canCheck} onClick={check}>
                Kiểm tra <Icon name="arrow-right" size={15} />
              </button>
            )}
          </footer>
        </section>
      </div>
    );
  }

  /* ----------------------------- landing ----------------------------- */
  return (
    <div className="page page--practice">
      <div className="practice-stats">
        <div className="practice-stat">
          <AccuracyGauge value={stats.accuracy} size={62} />
          <span className="practice-stat__copy">
            <b className="practice-stat__num">{stats.correctAnswers}/{stats.totalAnswers}</b>
            <small>Chính xác</small>
          </span>
        </div>
        <div className="practice-stat">
          <RingGauge value={stats.completedPercent} />
          <span className="practice-stat__copy">
            <b className="practice-stat__num">{stats.completedLessons}/{stats.totalLessons}</b>
            <small>Bài học</small>
          </span>
        </div>
      </div>
      <div className="practice-modes">
        {modes.map(({ focus: modeFocus, title, detail, icon: iconName }, index) => (
          <button
            key={modeFocus}
            className={`practice-mode ${index === 0 ? "practice-mode--forest" : ""}`}
            type="button"
            onClick={() => start(modeFocus)}
          >
            <span className={`practice-mode__icon ${index === 1 ? "practice-mode__icon--gold" : index === 2 ? "practice-mode__icon--sage" : ""}`}>
              <Icon name={iconName} size={19} />
            </span>
            <span className="practice-mode__copy">
              <b>{title}</b>
              <small>{detail}</small>
            </span>
            <Icon name="arrow-right" className="practice-mode__arrow" size={16} />
          </button>
        ))}
      </div>

      <section className="card region-practice">
        <div className="section-head">
          <h2>Ôn theo chặng</h2>
          <span className="muted">{bankSize} câu</span>
        </div>
        <div className="region-practice__grid">
          {regions.map((region) => {
            const count = regionQuestionCount(region.id);
            return (
              <button
                key={region.id}
                className={`region-practice__item ${count === 0 ? "is-empty" : ""}`}
                type="button"
                disabled={count === 0}
                onClick={() => start("region", region.id)}
              >
                <span className="region-practice__icon"><RegionIcon id={region.id} /></span>
                <span className="region-practice__copy">
                  <b>{region.title}</b>
                  <small>{count ? `${count} câu` : "Đang biên soạn"}</small>
                </span>
                <Icon name="arrow-right" size={17} />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function DataTable({ table }: { table: NonNullable<QuizQuestion["table"]> }) {
  return (
    <div className="data-table">
      <span className="data-table__caption">{table.caption}</span>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>{table.columns.map((column) => <th key={column}>{column}</th>)}</tr>
          </thead>
          <tbody>
            {table.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

type MapData = NonNullable<QuizQuestion["map"]>;

function UsProfileSvg({ map }: { map: MapData }) {
  const presets = [
    { x: 96, y: 86, lx: 24, ly: 42, lineToY: 50, anchor: "start" as const },
    { x: 268, y: 182, lx: 268, ly: 128, lineToY: 136, anchor: "middle" as const },
    { x: 420, y: 141, lx: 476, ly: 96, lineToY: 104, anchor: "end" as const },
  ];
  return (
    <svg viewBox="0 0 500 250" role="img" aria-label={map.note} style={{ fontFamily: "inherit" }}>
      <rect width="500" height="250" fill="#F2F3F5" />
      <g stroke="#B9C0C9" strokeWidth="1" strokeDasharray="3 5" opacity="0.55">
        <line x1="24" y1="100" x2="476" y2="100" />
        <line x1="24" y1="150" x2="476" y2="150" />
      </g>
      <path
        d="M24 198 L36 176 L52 126 L68 144 L96 86 L120 128 L144 104 L166 146 L186 175 C218 179, 246 182, 268 182 C292 182, 322 178, 348 174 Q366 154, 384 146 Q396 142, 406 152 Q420 134, 434 146 Q452 172, 476 198 Z"
        fill="#D8DDE3"
        stroke="#B9C0C9"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <g fill="none" stroke="#B9C0C9" strokeWidth="1.2" strokeLinecap="round">
        <path d="M96 86 L88 122 L95 148" />
        <path d="M144 104 L138 134" />
        <path d="M52 126 L56 154" />
        <path d="M384 146 Q388 162, 392 176" opacity="0.7" />
        <path d="M420 140 Q424 158, 428 176" opacity="0.7" />
      </g>
      <line x1="24" y1="198" x2="476" y2="198" stroke="#223A5E" strokeWidth="1.8" />
      {map.places.map((place, placeIndex) => {
        const p = presets[placeIndex] ?? {
          x: 40 + place.x * 4.2,
          y: 40 + place.y * 1.5,
          lx: 40 + place.x * 4.2,
          ly: 30 + place.y * 1.5,
          lineToY: 36 + place.y * 1.5,
          anchor: "middle" as const,
        };
        return (
          <g key={place.name}>
            <line x1={p.x} y1={p.y - 6} x2={p.x} y2={p.lineToY} stroke="#355982" strokeWidth="1.3" strokeDasharray="2 2" />
            <circle cx={p.x} cy={p.y} r="8" fill="#355982" opacity="0.18" />
            <circle cx={p.x} cy={p.y} r="4.2" fill="#223A5E" />
            <text x={p.lx} y={p.ly} textAnchor={p.anchor} fontSize="12.5" fontWeight="600" fill="#1C1F26">
              {String.fromCharCode(65 + placeIndex)} · {place.name}
            </text>
          </g>
        );
      })}
      <g>
        <text x="24" y="230" textAnchor="start" fontSize="12" fontWeight="700" fill="#223A5E">TÂY</text>
        <line x1="60" y1="226" x2="424" y2="226" stroke="#355982" strokeWidth="1.6" />
        <path d="M418 221 L426 226 L418 231" fill="none" stroke="#355982" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <text x="476" y="230" textAnchor="end" fontSize="12" fontWeight="700" fill="#223A5E">ĐÔNG</text>
      </g>
    </svg>
  );
}

function MalaccaSvg({ map }: { map: MapData }) {
  const presets = [
    { x: 222, y: 130, lx: 185, ly: 104, lineFromX: 222, lineFromY: 124, lineToX: 196, lineToY: 112, anchor: "middle" as const },
    { x: 368, y: 143, lx: 368, ly: 170, lineFromX: 368, lineFromY: 151, lineToX: 368, lineToY: 160, anchor: "middle" as const },
  ];
  return (
    <svg viewBox="0 0 500 250" role="img" aria-label={map.note} style={{ fontFamily: "inherit" }}>
      <rect width="500" height="250" fill="#F2F3F5" />
      <g stroke="#B9C0C9" strokeWidth="1" strokeDasharray="3 6" opacity="0.45">
        <line x1="20" y1="84" x2="480" y2="84" />
        <line x1="20" y1="168" x2="480" y2="168" />
        <line x1="125" y1="16" x2="125" y2="234" />
        <line x1="250" y1="16" x2="250" y2="234" />
        <line x1="375" y1="16" x2="375" y2="234" />
      </g>
      <g fill="#D8DDE3" stroke="#B9C0C9" strokeWidth="1.6" strokeLinejoin="round">
        <path d="M175 0 L208 54 L248 106 L288 140 Q300 148 308 138 L312 114 L290 72 L270 30 L264 0 Z" />
        <path d="M64 78 L122 104 L184 142 L244 182 L284 216 L304 250 L186 250 L134 206 L82 154 L48 104 Q48 84 64 78 Z" />
      </g>
      <g fill="none" stroke="#355982" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M72 44 C138 74, 206 122, 266 154 C306 174, 338 164, 424 108" strokeDasharray="6 4" />
        <path d="M80 42 L70 43 L75 51" />
        <path d="M416 107 L426 107 L422 116" />
      </g>
      <text x="22" y="28" fontSize="12" fontWeight="600" fill="#355982">Ấn Độ Dương</text>
      <text x="478" y="88" textAnchor="end" fontSize="12" fontWeight="600" fill="#355982">Biển Đông</text>
      <text x="478" y="104" textAnchor="end" fontSize="12" fill="#355982" opacity="0.85">(Thái Bình Dương)</text>
      <text x="236" y="42" textAnchor="middle" fontSize="12" fill="#1C1F26" opacity="0.72">Bán đảo Mã Lai</text>
      <text x="150" y="196" textAnchor="middle" fontSize="12" fill="#1C1F26" opacity="0.72">Đảo Xu-ma-tra</text>
      <g>
        <line x1="472" y1="46" x2="472" y2="28" stroke="#223A5E" strokeWidth="1.6" />
        <path d="M467 34 L472 26 L477 34" fill="none" stroke="#223A5E" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <text x="472" y="21" textAnchor="middle" fontSize="12" fontWeight="700" fill="#223A5E">B</text>
      </g>
      {map.places.map((place, placeIndex) => {
        const p = presets[placeIndex];
        if (!p) {
          const x = 64 + place.x * 3.7;
          const y = 32 + place.y * 1.7;
          const alignEnd = x > 330;
          return (
            <g key={place.name}>
              <circle cx={x} cy={y} r="8" fill="#355982" opacity="0.18" />
              <circle cx={x} cy={y} r="4.2" fill="#223A5E" />
              <text x={alignEnd ? x - 10 : x + 10} y={y - 8} textAnchor={alignEnd ? "end" : "start"} fontSize="12.5" fontWeight="600" fill="#1C1F26">
                {String.fromCharCode(65 + placeIndex)} · {place.name}
              </text>
            </g>
          );
        }
        return (
          <g key={place.name}>
            <line x1={p.lineFromX} y1={p.lineFromY} x2={p.lineToX} y2={p.lineToY} stroke="#355982" strokeWidth="1.3" strokeDasharray="2 2" />
            <circle cx={p.x} cy={p.y} r="8" fill="#355982" opacity="0.18" />
            <circle cx={p.x} cy={p.y} r="4.2" fill="#223A5E" />
            <text x={p.lx} y={p.ly} textAnchor={p.anchor} fontSize="12.5" fontWeight="600" fill="#1C1F26">
              {String.fromCharCode(65 + placeIndex)} · {place.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function UralsSvg({ map }: { map: MapData }) {
  const peaks = [
    "M146 74 L154 74 L150 67 Z",
    "M144 85 L152 85 L148 78 Z",
    "M146 96 L154 96 L150 89 Z",
    "M144 107 L152 107 L148 100 Z",
    "M142 118 L150 118 L146 111 Z",
    "M144 129 L152 129 L148 122 Z",
    "M141 140 L149 140 L145 133 Z",
    "M139 151 L147 151 L143 144 Z",
    "M138 161 L146 161 L142 154 Z",
  ];
  return (
    <svg viewBox="0 0 500 250" role="img" aria-label={map.note} style={{ fontFamily: "inherit" }}>
      <rect width="500" height="250" fill="#F2F3F5" />
      <text x="195" y="22" textAnchor="middle" fontSize="12" fontWeight="600" fill="#355982">Bắc Băng Dương</text>
      <g fill="#D8DDE3" stroke="#B9C0C9" strokeWidth="1.4" strokeLinejoin="round">
        <path d="M48 84 L52 66 L68 54 L90 56 L92 65 L76 72 L86 78 L98 68 L126 64 L148 64 L158 64 L164 46 L174 48 L172 66 L180 72 L188 60 L206 58 L228 34 L256 36 L268 54 L298 58 L328 54 L366 60 L402 56 L436 48 L472 56 L476 68 L456 76 L438 76 L428 92 L446 112 L442 146 L428 164 L422 154 L426 122 L416 102 L400 104 L382 118 L376 140 L386 154 L394 168 L386 194 L376 192 L372 174 L352 166 L330 182 L296 178 L264 188 L232 178 L196 176 L162 164 L128 166 L104 154 L88 158 L78 174 L60 156 L56 144 L38 126 L34 104 Z" />
        <path d="M136 52 Q138 38 152 32 Q156 34 152 40 Q144 45 142 54 Z" />
        <path d="M401 144 L406 148 L408 178 L402 180 L400 158 Z" />
      </g>
      <g fill="#355982" opacity="0.85">
        {peaks.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <text x="90" y="122" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1C1F26" opacity="0.6">PHẦN CHÂU ÂU</text>
      <text x="294" y="126" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1C1F26" opacity="0.6">PHẦN CHÂU Á</text>
      <text x="432" y="224" textAnchor="middle" fontSize="12" fontWeight="600" fill="#355982">Thái Bình Dương</text>
      <g>
        <line x1="476" y1="42" x2="476" y2="24" stroke="#223A5E" strokeWidth="1.6" />
        <path d="M471 30 L476 22 L481 30" fill="none" stroke="#223A5E" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <text x="476" y="17" textAnchor="middle" fontSize="12" fontWeight="700" fill="#223A5E">B</text>
      </g>
      {map.places.map((place, placeIndex) => (
        <g key={place.name}>
          <circle cx="147" cy="103" r="7.5" fill="#355982" opacity="0.18" />
          <circle cx="147" cy="103" r="3.8" fill="#223A5E" />
          <text x="160" y="107" fontSize="12.5" fontWeight="600" fill="#1C1F26">
            {String.fromCharCode(65 + placeIndex)} · {place.name}
          </text>
        </g>
      ))}
    </svg>
  );
}

function HormuzSvg({ map }: { map: MapData }) {
  return (
    <svg viewBox="0 0 500 250" role="img" aria-label={map.note} style={{ fontFamily: "inherit" }}>
      <rect width="500" height="250" fill="#F2F3F5" />
      <g fill="#D8DDE3" stroke="#B9C0C9" strokeWidth="1.6" strokeLinejoin="round">
        <path d="M0 0 H500 V78 L452 72 L404 82 L362 74 L322 72 L268 98 L196 94 L120 80 L52 88 L0 100 Z" />
        <path d="M0 250 V158 L44 148 L110 152 L118 138 L128 128 L140 140 L196 146 L262 140 L300 148 L318 110 L326 100 L340 108 L352 148 L386 176 L420 208 L442 250 Z" />
      </g>
      <g fill="none" stroke="#355982" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M30 118 C110 106, 210 110, 292 102 C316 98, 328 92, 344 92 C380 94, 420 110, 464 124" strokeDasharray="6 4" />
        <path d="M38 112 L28 117 L37 124" />
        <path d="M456 118 L466 123 L458 131" />
      </g>
      <text x="168" y="134" textAnchor="middle" fontSize="12" fontWeight="600" fill="#355982">Vịnh Ba Tư</text>
      <text x="446" y="140" textAnchor="end" fontSize="12" fontWeight="600" fill="#355982">Vịnh Ô-man</text>
      <text x="446" y="156" textAnchor="end" fontSize="12" fill="#355982" opacity="0.85">(ra Biển A-rập)</text>
      <text x="140" y="44" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1C1F26" opacity="0.6">I-ran</text>
      <text x="96" y="198" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1C1F26" opacity="0.6">A-rập Xê-út</text>
      <text x="404" y="206" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1C1F26" opacity="0.6">Ô-man</text>
      <g>
        <line x1="476" y1="46" x2="476" y2="28" stroke="#223A5E" strokeWidth="1.6" />
        <path d="M471 34 L476 26 L481 34" fill="none" stroke="#223A5E" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <text x="476" y="21" textAnchor="middle" fontSize="12" fontWeight="700" fill="#223A5E">B</text>
      </g>
      {map.places.map((place, placeIndex) => (
        <g key={place.name}>
          <line x1="334" y1="98" x2="314" y2="114" stroke="#355982" strokeWidth="1.3" strokeDasharray="2 2" />
          <circle cx="340" cy="92" r="8" fill="#355982" opacity="0.18" />
          <circle cx="340" cy="92" r="4.2" fill="#223A5E" />
          <text x="306" y="122" textAnchor="end" fontSize="12.5" fontWeight="600" fill="#1C1F26">
            {String.fromCharCode(65 + placeIndex)} · {place.name}
          </text>
        </g>
      ))}
    </svg>
  );
}

function SuezSvg({ map }: { map: MapData }) {
  const canal = "M292 58 C295 88, 298 118, 303 148 C306 166, 309 178, 312 190";
  return (
    <svg viewBox="0 0 500 250" role="img" aria-label={map.note} style={{ fontFamily: "inherit" }}>
      <rect width="500" height="250" fill="#F2F3F5" />
      <path
        d="M0 64 C40 56, 84 68, 118 64 C150 60, 168 56, 200 60 C260 66, 330 54, 390 60 C430 64, 470 62, 500 58 L500 196 C488 186, 480 178, 472 168 C464 156, 454 146, 446 138 C438 152, 428 162, 420 176 C410 192, 400 208, 392 224 C374 210, 354 198, 336 190 L322 186 L306 190 C310 204, 316 218, 320 230 C324 238, 327 244, 330 250 L0 250 Z"
        fill="#D8DDE3"
        stroke="#B9C0C9"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M148 176 C148 150, 147 128, 146 112 C140 96, 128 80, 114 68 M146 112 C154 96, 166 80, 182 70" fill="none" stroke="#355982" strokeWidth="1.4" opacity="0.65" strokeLinecap="round" />
      <path d={canal} fill="none" stroke="#B9C0C9" strokeWidth="11" strokeLinecap="round" />
      <path d={canal} fill="none" stroke="#F2F3F5" strokeWidth="7.5" strokeLinecap="round" />
      <g fill="#F2F3F5" stroke="#B9C0C9" strokeWidth="1">
        <ellipse cx="291" cy="80" rx="9.5" ry="5" />
        <ellipse cx="300" cy="126" rx="8.5" ry="5" />
        <ellipse cx="306" cy="162" rx="12" ry="6.5" />
      </g>
      <g fill="none" stroke="#355982" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M292 40 C294 70, 297 100, 301 130 C305 158, 309 176, 314 192 C322 208, 334 224, 348 240" strokeDasharray="6 4" />
        <path d="M286 47 L291 37 L298 45" />
        <path d="M339 233 L350 241 L337 245" />
      </g>
      <text x="118" y="32" textAnchor="middle" fontSize="12" fontWeight="600" fill="#355982">Địa Trung Hải</text>
      <text x="164" y="132" fontSize="12" fontWeight="600" fill="#355982" opacity="0.85">Sông Nin</text>
      <text x="104" y="208" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1C1F26" opacity="0.6">Ai Cập</text>
      <text x="384" y="154" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1C1F26" opacity="0.6">Bán đảo Xi-nai</text>
      <text x="448" y="234" textAnchor="middle" fontSize="12" fontWeight="600" fill="#355982">Biển Đỏ</text>
      <g>
        <line x1="476" y1="46" x2="476" y2="28" stroke="#223A5E" strokeWidth="1.6" />
        <path d="M471 34 L476 26 L481 34" fill="none" stroke="#223A5E" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <text x="476" y="21" textAnchor="middle" fontSize="12" fontWeight="700" fill="#223A5E">B</text>
      </g>
      {map.places.map((place, placeIndex) => (
        <g key={place.name}>
          <circle cx="300" cy="126" r="8" fill="#355982" opacity="0.18" />
          <circle cx="300" cy="126" r="4.2" fill="#223A5E" />
          <text x="316" y="118" fontSize="12.5" fontWeight="600" fill="#1C1F26">
            {String.fromCharCode(65 + placeIndex)} · {place.name}
          </text>
        </g>
      ))}
    </svg>
  );
}

function ChinaProfileSvg({ map }: { map: MapData }) {
  const presets = [
    { x: 100, y: 64, lx: 24, ly: 40, lineToY: 48, anchor: "start" as const },
    { x: 250, y: 121, lx: 250, ly: 88, lineToY: 96, anchor: "middle" as const },
    { x: 415, y: 171, lx: 476, ly: 132, lineToY: 140, anchor: "end" as const },
  ];
  return (
    <svg viewBox="0 0 500 250" role="img" aria-label={map.note} style={{ fontFamily: "inherit" }}>
      <rect width="500" height="250" fill="#F2F3F5" />
      <g stroke="#B9C0C9" strokeWidth="1" strokeDasharray="3 5" opacity="0.55">
        <line x1="24" y1="100" x2="476" y2="100" />
        <line x1="24" y1="150" x2="476" y2="150" />
      </g>
      <path
        d="M24 198 L30 148 L42 104 L54 84 L64 64 L76 80 L88 68 C110 64, 132 64, 150 66 C158 88, 166 106, 180 120 C200 126, 240 122, 268 124 C288 126, 304 124, 314 122 C326 140, 336 156, 352 168 C392 174, 438 174, 476 176 L476 198 Z"
        fill="#D8DDE3"
        stroke="#B9C0C9"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <g fill="none" stroke="#355982" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M64 60 C100 58, 128 60, 148 62 C158 84, 168 102, 182 116 C210 121, 250 119, 280 120 C300 121, 308 120, 318 124 C330 140, 340 154, 356 164 C396 170, 440 170, 470 168" />
        <path d="M462 162 L474 167 L463 174" />
        <path d="M196 118 C240 115, 280 116, 306 118 C322 132, 334 148, 350 158 C380 164, 420 164, 446 161" />
        <path d="M438 155 L450 160 L439 167" />
      </g>
      <line x1="24" y1="198" x2="500" y2="198" stroke="#223A5E" strokeWidth="1.8" />
      {map.places.map((place, placeIndex) => {
        const p = presets[placeIndex] ?? presets[presets.length - 1];
        return (
          <g key={place.name}>
            <line x1={p.x} y1={p.y - 6} x2={p.x} y2={p.lineToY} stroke="#355982" strokeWidth="1.3" strokeDasharray="2 2" />
            <circle cx={p.x} cy={p.y} r="8" fill="#355982" opacity="0.18" />
            <circle cx={p.x} cy={p.y} r="4.2" fill="#223A5E" />
            <text x={p.lx} y={p.ly} textAnchor={p.anchor} fontSize="12.5" fontWeight="600" fill="#1C1F26">
              {String.fromCharCode(65 + placeIndex)} · {place.name}
            </text>
          </g>
        );
      })}
      <g>
        <text x="24" y="230" textAnchor="start" fontSize="12" fontWeight="700" fill="#223A5E">TÂY</text>
        <line x1="60" y1="226" x2="424" y2="226" stroke="#355982" strokeWidth="1.6" />
        <path d="M418 221 L426 226 L418 231" fill="none" stroke="#355982" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <text x="476" y="230" textAnchor="end" fontSize="12" fontWeight="700" fill="#223A5E">ĐÔNG</text>
      </g>
    </svg>
  );
}

function UsOceansSvg({ map }: { map: MapData }) {
  return (
    <svg viewBox="0 0 500 250" role="img" aria-label={map.note} style={{ fontFamily: "inherit" }}>
      <rect width="500" height="250" fill="#F2F3F5" />
      <path
        d="M70 60 L300 60 L314 88 L330 64 L344 84 L356 62 L398 48 L416 42 L408 66 L420 92 L408 116 L412 132 L400 144 L408 168 L406 192 L390 190 L384 158 L378 146 L344 136 L318 140 L310 152 L296 166 L282 184 L264 190 L228 170 L192 168 L162 160 L140 152 L118 160 L100 128 L86 94 L74 66 Z"
        fill="#D8DDE3"
        stroke="#B9C0C9"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <text x="26" y="234" fontSize="12" fontWeight="600" fill="#355982">Thái Bình Dương</text>
      <text x="474" y="234" textAnchor="end" fontSize="12" fontWeight="600" fill="#355982">Đại Tây Dương</text>
      <text x="338" y="174" textAnchor="middle" fontSize="12" fontWeight="600" fill="#355982">Vịnh Mê-hi-cô</text>
      <g>
        <line x1="476" y1="46" x2="476" y2="28" stroke="#223A5E" strokeWidth="1.6" />
        <path d="M471 34 L476 26 L481 34" fill="none" stroke="#223A5E" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <text x="476" y="21" textAnchor="middle" fontSize="12" fontWeight="700" fill="#223A5E">B</text>
      </g>
      {map.places.map((place, placeIndex) => (
        <g key={place.name}>
          <line x1="246" y1="106" x2="246" y2="96" stroke="#355982" strokeWidth="1.3" strokeDasharray="2 2" />
          <circle cx="246" cy="114" r="8" fill="#355982" opacity="0.18" />
          <circle cx="246" cy="114" r="4.2" fill="#223A5E" />
          <text x="246" y="88" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#1C1F26">
            {String.fromCharCode(65 + placeIndex)} · {place.name}
          </text>
        </g>
      ))}
    </svg>
  );
}

function AseanPartsSvg({ map }: { map: MapData }) {
  return (
    <svg viewBox="0 0 500 250" role="img" aria-label={map.note} style={{ fontFamily: "inherit" }}>
      <rect width="500" height="250" fill="#F2F3F5" />
      <g fill="#D8DDE3" stroke="#B9C0C9" strokeWidth="1.6" strokeLinejoin="round">
        <path d="M30 0 H430 L424 30 L388 48 L356 44 L336 62 L326 88 L316 112 L296 104 L276 114 L258 96 L248 74 L230 58 L240 92 L258 128 L278 160 L292 184 L302 178 L288 144 L268 108 L256 78 L266 56 L248 40 L230 54 L206 72 L176 60 L150 74 L128 52 L108 58 L88 34 L58 28 L34 22 Z" />
        <path d="M64 78 L122 104 L184 142 L244 182 L284 216 L304 250 L186 250 L134 206 L82 154 L48 104 Q48 84 64 78 Z" />
        <path d="M330 124 C348 106, 378 100, 398 112 L426 106 C434 124, 426 140, 432 156 C420 174, 430 186, 406 196 C382 206, 354 202, 342 184 L322 168 C318 148, 320 134, 330 124 Z" />
        <path d="M108 240 C170 230, 240 228, 306 234 L302 246 C220 250, 150 250, 112 248 Z" />
        <path d="M446 66 C458 58, 472 64, 474 78 C475 92, 464 102, 452 98 C442 94, 440 74, 446 66 Z" />
        <path d="M462 116 C472 110, 482 118, 480 132 C478 144, 466 148, 458 140 C452 132, 454 122, 462 116 Z" />
        <path d="M440 168 C450 160, 462 166, 460 178 L470 190 C460 196, 448 192, 444 184 C436 180, 434 174, 440 168 Z" />
        <path d="M486 196 L500 188 L500 250 L478 250 C472 232, 474 210, 486 196 Z" />
      </g>
      <text x="132" y="44" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1C1F26" opacity="0.6">ĐÔNG NAM Á LỤC ĐỊA</text>
      <text x="392" y="228" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1C1F26" opacity="0.6">ĐÔNG NAM Á HẢI ĐẢO</text>
      <text x="392" y="74" textAnchor="middle" fontSize="12" fontWeight="600" fill="#355982">Biển Đông</text>
      <g>
        <line x1="476" y1="46" x2="476" y2="28" stroke="#223A5E" strokeWidth="1.6" />
        <path d="M471 34 L476 26 L481 34" fill="none" stroke="#223A5E" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <text x="476" y="21" textAnchor="middle" fontSize="12" fontWeight="700" fill="#223A5E">B</text>
      </g>
      {map.places.map((place, placeIndex) => {
        const presets = [
          { x: 246, y: 26, lx: 262, ly: 20, anchor: "start" as const },
          { x: 378, y: 156, lx: 362, ly: 148, anchor: "end" as const },
        ];
        const p = presets[placeIndex] ?? presets[0];
        return (
          <g key={place.name}>
            <circle cx={p.x} cy={p.y} r="8" fill="#355982" opacity="0.18" />
            <circle cx={p.x} cy={p.y} r="4.2" fill="#223A5E" />
            <text x={p.lx} y={p.ly} textAnchor={p.anchor} fontSize="12.5" fontWeight="600" fill="#1C1F26">
              {String.fromCharCode(65 + placeIndex)} · {place.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function AndesSvg({ map }: { map: MapData }) {
  const peaks = [
    [132, 62], [156, 92], [178, 124], [196, 156], [212, 188], [222, 220],
  ];
  return (
    <svg viewBox="0 0 500 250" role="img" aria-label={map.note} style={{ fontFamily: "inherit" }}>
      <rect width="500" height="250" fill="#F2F3F5" />
      <path
        d="M110 34 L176 28 L236 28 L296 36 L348 52 L388 74 L412 100 L404 118 L382 146 L352 172 L322 196 L300 222 L292 250 L232 250 L224 212 L210 180 L192 148 L168 116 L140 82 L118 58 Z"
        fill="#D8DDE3"
        stroke="#B9C0C9"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <g fill="#355982" opacity="0.85">
        {peaks.map(([cx, cy]) => (
          <path key={`${cx}-${cy}`} d={`M${cx - 6} ${cy + 5} L${cx + 6} ${cy + 5} L${cx} ${cy - 6} Z`} />
        ))}
      </g>
      <text x="24" y="120" fontSize="12" fontWeight="600" fill="#355982">Thái Bình Dương</text>
      <text x="472" y="72" textAnchor="end" fontSize="12" fontWeight="600" fill="#355982">Đại Tây Dương</text>
      <g>
        <line x1="476" y1="46" x2="476" y2="28" stroke="#223A5E" strokeWidth="1.6" />
        <path d="M471 34 L476 26 L481 34" fill="none" stroke="#223A5E" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <text x="476" y="21" textAnchor="middle" fontSize="12" fontWeight="700" fill="#223A5E">B</text>
      </g>
      {map.places.map((place, placeIndex) => (
        <g key={place.name}>
          <circle cx="178" cy="124" r="8" fill="#355982" opacity="0.18" />
          <circle cx="178" cy="124" r="4.2" fill="#223A5E" />
          <text x="194" y="116" fontSize="12.5" fontWeight="600" fill="#1C1F26">
            {String.fromCharCode(65 + placeIndex)} · {place.name}
          </text>
        </g>
      ))}
    </svg>
  );
}

function ChinaEastWestSvg({ map }: { map: MapData }) {
  return (
    <svg viewBox="0 0 500 250" role="img" aria-label={map.note} style={{ fontFamily: "inherit" }}>
      <rect width="500" height="250" fill="#F2F3F5" />
      <path
        d="M96 66 C130 48, 176 40, 224 40 C280 40, 320 44, 348 52 C376 40, 404 40, 420 56 C434 70, 430 88, 414 100 C402 112, 398 124, 404 142 C410 158, 398 172, 376 180 C348 188, 316 184, 292 186 C268 196, 240 196, 218 184 C196 190, 172 182, 158 164 C138 150, 124 128, 112 104 C102 88, 94 76, 96 66 Z"
        fill="#D8DDE3"
        stroke="#B9C0C9"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <ellipse cx="268" cy="208" rx="10" ry="5" fill="#D8DDE3" stroke="#B9C0C9" strokeWidth="1.4" />
      <path d="M272 48 C262 84, 264 124, 256 168 C254 178, 252 186, 250 192" fill="none" stroke="#355982" strokeWidth="1.6" strokeDasharray="5 4" />
      <text x="172" y="112" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1C1F26" opacity="0.6">MIỀN TÂY</text>
      <text x="342" y="112" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1C1F26" opacity="0.6">MIỀN ĐÔNG</text>
      <g>
        <line x1="476" y1="46" x2="476" y2="28" stroke="#223A5E" strokeWidth="1.6" />
        <path d="M471 34 L476 26 L481 34" fill="none" stroke="#223A5E" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <text x="476" y="21" textAnchor="middle" fontSize="12" fontWeight="700" fill="#223A5E">B</text>
      </g>
      {map.places.map((place, placeIndex) => {
        const presets = [
          { x: 178, y: 92, lx: 178, ly: 72, anchor: "middle" as const },
          { x: 338, y: 92, lx: 338, ly: 72, anchor: "middle" as const },
        ];
        const p = presets[placeIndex] ?? presets[0];
        return (
          <g key={place.name}>
            <line x1={p.x} y1={p.y - 6} x2={p.x} y2={p.ly + 6} stroke="#355982" strokeWidth="1.3" strokeDasharray="2 2" />
            <circle cx={p.x} cy={p.y} r="8" fill="#355982" opacity="0.18" />
            <circle cx={p.x} cy={p.y} r="4.2" fill="#223A5E" />
            <text x={p.lx} y={p.ly} textAnchor={p.anchor} fontSize="12.5" fontWeight="600" fill="#1C1F26">
              {String.fromCharCode(65 + placeIndex)} · {place.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function RussiaDensitySvg({ map }: { map: MapData }) {
  const westDots: [number, number][] = [];
  [58, 72, 86, 100, 114, 128].forEach((gx) => {
    [76, 90, 104, 118, 132, 146].forEach((gy) => westDots.push([gx, gy]));
  });
  const eastDots: [number, number][] = [
    [200, 84], [246, 72], [292, 96], [338, 80], [384, 104], [228, 128], [318, 132], [276, 152], [368, 148], [420, 120],
  ];
  const peaks = [
    "M146 74 L154 74 L150 67 Z", "M144 85 L152 85 L148 78 Z", "M146 96 L154 96 L150 89 Z",
    "M144 107 L152 107 L148 100 Z", "M142 118 L150 118 L146 111 Z", "M144 129 L152 129 L148 122 Z",
    "M141 140 L149 140 L145 133 Z", "M139 151 L147 151 L143 144 Z", "M138 161 L146 161 L142 154 Z",
  ];
  return (
    <svg viewBox="0 0 500 250" role="img" aria-label={map.note} style={{ fontFamily: "inherit" }}>
      <rect width="500" height="250" fill="#F2F3F5" />
      <text x="195" y="22" textAnchor="middle" fontSize="12" fontWeight="600" fill="#355982">Bắc Băng Dương</text>
      <g fill="#D8DDE3" stroke="#B9C0C9" strokeWidth="1.4" strokeLinejoin="round">
        <path d="M48 84 L52 66 L68 54 L90 56 L92 65 L76 72 L86 78 L98 68 L126 64 L148 64 L158 64 L164 46 L174 48 L172 66 L180 72 L188 60 L206 58 L228 34 L256 36 L268 54 L298 58 L328 54 L366 60 L402 56 L436 48 L472 56 L476 68 L456 76 L438 76 L428 92 L446 112 L442 146 L428 164 L422 154 L426 122 L416 102 L400 104 L382 118 L376 140 L386 154 L394 168 L386 194 L376 192 L372 174 L352 166 L330 182 L296 178 L264 188 L232 178 L196 176 L162 164 L128 166 L104 154 L88 158 L78 174 L60 156 L56 144 L38 126 L34 104 Z" />
        <path d="M136 52 Q138 38 152 32 Q156 34 152 40 Q144 45 142 54 Z" />
        <path d="M401 144 L406 148 L408 178 L402 180 L400 158 Z" />
      </g>
      <g fill="#355982" opacity="0.4">
        {peaks.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <g fill="#355982">
        {westDots.map(([cx, cy]) => (
          <circle key={`w${cx}-${cy}`} cx={cx} cy={cy} r="1.7" opacity="0.75" />
        ))}
        {eastDots.map(([cx, cy]) => (
          <circle key={`e${cx}-${cy}`} cx={cx} cy={cy} r="1.7" opacity="0.75" />
        ))}
      </g>
      <text x="432" y="224" textAnchor="middle" fontSize="12" fontWeight="600" fill="#355982">Thái Bình Dương</text>
      <g>
        <line x1="476" y1="42" x2="476" y2="24" stroke="#223A5E" strokeWidth="1.6" />
        <path d="M471 30 L476 22 L481 30" fill="none" stroke="#223A5E" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <text x="476" y="17" textAnchor="middle" fontSize="12" fontWeight="700" fill="#223A5E">B</text>
      </g>
      {map.places.map((place, placeIndex) => {
        const presets = [
          { x: 92, y: 108, lx: 92, ly: 170, anchor: "middle" as const, lineFromY: 116, lineToY: 158 },
          { x: 330, y: 108, lx: 330, ly: 80, anchor: "middle" as const, lineFromY: 100, lineToY: 88 },
        ];
        const p = presets[placeIndex] ?? presets[0];
        return (
          <g key={place.name}>
            <line x1={p.x} y1={p.lineFromY} x2={p.x} y2={p.lineToY} stroke="#355982" strokeWidth="1.3" strokeDasharray="2 2" />
            <circle cx={p.x} cy={p.y} r="8" fill="#355982" opacity="0.18" />
            <circle cx={p.x} cy={p.y} r="4.2" fill="#223A5E" />
            <text x={p.lx} y={p.ly} textAnchor={p.anchor} fontSize="12.5" fontWeight="600" fill="#1C1F26">
              {String.fromCharCode(65 + placeIndex)} · {place.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function CapePortsSvg({ map }: { map: MapData }) {
  return (
    <svg viewBox="0 0 500 250" role="img" aria-label={map.note} style={{ fontFamily: "inherit" }}>
      <rect width="500" height="250" fill="#F2F3F5" />
      <path
        d="M118 0 L452 0 C458 40, 452 76, 436 108 C422 136, 402 158, 380 172 C356 186, 332 194, 312 192 C292 202, 268 206, 248 200 C226 194, 208 180, 196 160 C180 134, 164 104, 150 72 C138 46, 126 22, 118 0 Z"
        fill="#D8DDE3"
        stroke="#B9C0C9"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <g fill="none" stroke="#355982" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 148 C80 190, 160 218, 248 224 C330 228, 420 196, 492 148" strokeDasharray="6 4" />
        <path d="M16 140 L6 147 L15 155" />
        <path d="M484 140 L494 147 L485 155" />
      </g>
      <text x="285" y="96" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1C1F26" opacity="0.6">Nam Phi</text>
      <text x="26" y="234" fontSize="12" fontWeight="600" fill="#355982">Đại Tây Dương</text>
      <text x="474" y="234" textAnchor="end" fontSize="12" fontWeight="600" fill="#355982">Ấn Độ Dương</text>
      {map.places.map((place, placeIndex) => {
        const presets = [
          { x: 202, y: 162, lx: 186, ly: 154, anchor: "end" as const },
          { x: 384, y: 160, lx: 368, ly: 148, anchor: "end" as const },
        ];
        const p = presets[placeIndex] ?? presets[0];
        return (
          <g key={place.name}>
            <circle cx={p.x} cy={p.y} r="8" fill="#355982" opacity="0.18" />
            <circle cx={p.x} cy={p.y} r="4.2" fill="#223A5E" />
            <text x={p.lx} y={p.ly} textAnchor={p.anchor} fontSize="12.5" fontWeight="600" fill="#1C1F26">
              {String.fromCharCode(65 + placeIndex)} · {place.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function JapanPlatesSvg({ map }: { map: MapData }) {
  return (
    <svg viewBox="0 0 500 250" role="img" aria-label={map.note} style={{ fontFamily: "inherit" }}>
      <rect width="500" height="250" fill="#F2F3F5" />
      <g fill="#D8DDE3" stroke="#B9C0C9" strokeWidth="1.6" strokeLinejoin="round">
        <path d="M0 0 H128 L112 30 L84 52 L48 66 L0 58 Z" />
        <path d="M362 34 C378 22, 402 24, 414 40 L424 58 C420 76, 406 88, 388 90 L362 86 C350 78, 348 58, 354 44 Z" />
        <path d="M352 84 C318 100, 284 120, 254 140 C232 154, 214 166, 202 182 L222 194 C244 172, 280 148, 316 128 C338 116, 354 104, 364 96 Z" />
        <path d="M158 192 C176 184, 196 192, 200 208 C204 224, 192 238, 174 238 C158 238, 146 224, 148 208 C149 200, 152 195, 158 192 Z" />
      </g>
      <ellipse cx="238" cy="192" rx="17" ry="6.5" transform="rotate(-18 238 192)" fill="#D8DDE3" stroke="#B9C0C9" strokeWidth="1.6" />
      <g fill="none" stroke="#355982" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M446 44 C436 92, 408 136, 368 168 C336 194, 298 210, 262 218" strokeDasharray="6 4" />
        <path d="M412 112 L400 119 L411 127" />
        <path d="M352 174 L340 181 L351 189" />
        <path d="M188 222 C230 214, 282 198, 326 176 C344 167, 358 158, 368 148" strokeDasharray="6 4" />
      </g>
      <text x="44" y="30" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1C1F26" opacity="0.6">Châu Á</text>
      <text x="105" y="150" textAnchor="middle" fontSize="12" fontWeight="600" fill="#355982">Biển Nhật Bản</text>
      <text x="486" y="120" textAnchor="end" fontSize="12" fontWeight="600" fill="#355982">Mảng Thái Bình Dương</text>
      <text x="330" y="240" textAnchor="middle" fontSize="12" fontWeight="600" fill="#355982">Mảng Phi-líp-pin</text>
      <g>
        <line x1="476" y1="46" x2="476" y2="28" stroke="#223A5E" strokeWidth="1.6" />
        <path d="M471 34 L476 26 L481 34" fill="none" stroke="#223A5E" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <text x="476" y="21" textAnchor="middle" fontSize="12" fontWeight="700" fill="#223A5E">B</text>
      </g>
      {map.places.map((place, placeIndex) => (
        <g key={place.name}>
          <circle cx="292" cy="130" r="8" fill="#355982" opacity="0.18" />
          <circle cx="292" cy="130" r="4.2" fill="#223A5E" />
          <text x="276" y="122" textAnchor="end" fontSize="12.5" fontWeight="600" fill="#1C1F26">
            {String.fromCharCode(65 + placeIndex)} · {place.name}
          </text>
        </g>
      ))}
    </svg>
  );
}


function DefaultSchematicSvg({ map }: { map: MapData }) {
  return (
    <svg viewBox="0 0 500 250" role="img" aria-label={map.note}>
      <rect width="500" height="250" fill="#F2F3F5" />
      <g fill="#D8DDE3" stroke="#B9C0C9" strokeWidth="1.4">
        <path d="M55 47c38-25 85-18 103 4l-14 28-28 8-13 24-31-9-29-21z" />
        <path d="M217 52l61-15 43 21-9 25-34 6-18 26-27-12-20-25z" />
        <path d="M286 122l52-13 44 23-17 34-41 12-29-22z" />
        <path d="M152 147l39-13 26 17-18 32-31-3z" />
      </g>
      <g stroke="#CCD1D9" strokeDasharray="3 6">
        <path d="M64 191H438M95 36v176M202 36v176M309 36v176M416 36v176" />
      </g>
      <path d="M418 49v-15m0 0-5 7m5-7 5 7" stroke="#5C6879" strokeWidth="1.5" />
      <text x="418" y="26" textAnchor="middle" fontSize="11" fill="#5C6879">B</text>
      {map.places.map((place, placeIndex) => {
        const x = 64 + place.x * 3.7;
        const y = 32 + place.y * 1.7;
        return (
          <g key={place.name}>
            <circle cx={x} cy={y} r="9" fill="#16161C" opacity=".12" />
            <circle cx={x} cy={y} r="4.5" fill="#16161C" />
            <text x={x + 9} y={y - 8} fontSize="12" fontWeight="600" fill="#1C1F26">
              {String.fromCharCode(65 + placeIndex)} · {place.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function SchematicMap({ map }: { map: MapData }) {
  return (
    <div className="schematic">
      <div className="schematic__title"><Icon name="map" size={14} /> {map.title}</div>
      {map.variant === "us-profile" ? (
        <UsProfileSvg map={map} />
      ) : map.variant === "malacca" ? (
        <MalaccaSvg map={map} />
      ) : map.variant === "urals" ? (
        <UralsSvg map={map} />
      ) : map.variant === "hormuz" ? (
        <HormuzSvg map={map} />
      ) : map.variant === "suez" ? (
        <SuezSvg map={map} />
      ) : map.variant === "china-profile" ? (
        <ChinaProfileSvg map={map} />
      ) : map.variant === "us-oceans" ? (
        <UsOceansSvg map={map} />
      ) : map.variant === "asean-parts" ? (
        <AseanPartsSvg map={map} />
      ) : map.variant === "andes" ? (
        <AndesSvg map={map} />
      ) : map.variant === "china-eastwest" ? (
        <ChinaEastWestSvg map={map} />
      ) : map.variant === "russia-density" ? (
        <RussiaDensitySvg map={map} />
      ) : map.variant === "cape-ports" ? (
        <CapePortsSvg map={map} />
      ) : map.variant === "japan-plates" ? (
        <JapanPlatesSvg map={map} />
      ) : (
        <DefaultSchematicSvg map={map} />
      )}
      <span className="schematic__note">{map.note}</span>
    </div>
  );
}
