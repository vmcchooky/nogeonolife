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
import { Kicker } from "@/components/ui";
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
            <Kicker>Kết quả</Kicker>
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

function SchematicMap({ map }: { map: NonNullable<QuizQuestion["map"]> }) {
  return (
    <div className="schematic">
      <div className="schematic__title"><Icon name="map" size={14} /> {map.title}</div>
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
      <span className="schematic__note">{map.note}</span>
    </div>
  );
}
