"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { appendix, formulas, lessonById, lessons, regions } from "@/lib/content";
import type { Formula, Mission, Region, StudentProgress } from "@/lib/types";
import { LessonBody } from "@/components/LessonBody";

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

export function LibraryView(props: Props) {
  const {
    progress, selectedLessonId, search, tab, formulaIndex, lessonMode,
    mission, missionChoice, missionSubmitted,
  } = props;

  const [indexOpen, setIndexOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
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
  const notes = progress.notes[lesson.id] ?? "";
  const highlights = progress.highlights[lesson.id] ?? [];
  const currentFormula = formulas[formulaIndex] ?? formulas[0];
  const query = search.trim().toLocaleLowerCase("vi");

  const visibleRegions = regions
    .map((item) => ({
      region: item,
      lessons: item.lessonIds
        .map((id) => lessonById.get(id))
        .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
        .filter((entry) => !query || `${entry.name} ${entry.title} ${entry.group}`.toLocaleLowerCase("vi").includes(query)),
    }))
    .filter((group) => group.lessons.length > 0);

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
        <div className="segmented" role="tablist" aria-label="Khu vực học">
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
            aria-label="Tìm bài học"
            placeholder="Tìm bài học…"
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
              <Icon name="chevron-down" size={16} />
            </button>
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
          </aside>

          <article className="card reader" key={lesson.id}>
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
              />
            ) : (
              <div className="empty-state">
                <Icon name="help" size={22} />
                <b>Bài phụ lục là tài liệu tra cứu</b>
              </div>
            )}
          </article>
        </div>
      ) : (
        <div className="formula-grid">
          <aside className="card formula-index">
            <div className="formula-index__list">
              {formulas.map((item: Formula, index: number) => (
                <button
                  key={item.name}
                  className={`formula-link ${index === formulaIndex ? "is-active" : ""}`}
                  type="button"
                  onClick={() => props.onFormula(index)}
                >
                  <span>{String.fromCharCode(65 + index)}</span>
                  <b>{item.name.replace(/^[A-G] · /, "")}</b>
                  <Icon name="chevron-right" size={14} />
                </button>
              ))}
            </div>
          </aside>

          <section className="card formula-detail">
            {currentFormula.secs.map((section, index) => (
              <article className="formula-section" key={`${section.t ?? "section"}-${index}`}>
                {section.t && <h3>{section.t}</h3>}
                {section.note && <p className="formula-note">{section.note}</p>}
                <div className="table-wrap">
                  <table>
                    <tbody>
                      {section.rows.map((row, rowIndex) => (
                        <tr key={rowIndex}>
                          {row.map((cell, cellIndex) =>
                            rowIndex === 0 || cellIndex === 0 ? <th key={cellIndex}>{cell}</th> : <td key={cellIndex}>{cell}</td>,
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}

function MissionPanel({ mission, selected, submitted, onChoose, onSubmit }: {
  mission: Mission;
  selected: number | null;
  submitted: boolean;
  attempts?: number;
  onChoose: (index: number) => void;
  onSubmit: () => void;
}) {
  const correct = selected === mission.answer;
  return (
    <div className="mission">
      <div className={`mission__visual mission__visual--${mission.kind}`}>
        <div className="mission__visual-head">
          <span><Icon name="pin" size={13} /> {mission.visualTitle}</span>
          <span className="mission__compass">N</span>
        </div>
        <div className="mission__visual-body">
          {mission.visualItems.map((item, index) => (
            <span key={item} className="mission__chip" style={{ animationDelay: `${index * 80}ms` }}>{item}</span>
          ))}
        </div>
        <div className="mission__visual-foot">NOGEONOLIFE <span>FIELD NOTES · 11</span></div>
      </div>

      <div className="mission__body">
        <h2>{mission.prompt}</h2>
        <div className="mission__options">
          {mission.options.map((option, index) => {
            const isCorrect = submitted && index === mission.answer;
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
              </button>
            );
          })}
        </div>

        {submitted ? (
          <div className={`feedback ${correct ? "is-correct" : "is-wrong"}`}>
            <b>{correct ? "Chính xác." : "Cùng xem lại nhé."}</b>
            <p>{mission.explanation}</p>
            <div className="feedback__foot">
              <span>{correct ? "+6 điểm khám phá" : "Thử lại để ghi điểm tốt hơn."}</span>
              <button className="button button--small button--outline" type="button" onClick={() => onChoose(-1)}>
                Thử lại <Icon name="arrow-right" size={13} />
              </button>
            </div>
          </div>
        ) : (
          <div className="mission__submit">
            <button className="button button--forest" type="button" disabled={selected == null} onClick={onSubmit}>
              Kiểm tra đáp án <Icon name="arrow-right" size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
