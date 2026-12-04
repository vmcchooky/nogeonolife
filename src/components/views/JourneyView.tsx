"use client";

import { Icon } from "@/components/Icon";
import { lessonById, regions } from "@/lib/content";
import { Kicker, Stamp } from "@/components/ui";
import type { Mission, Region, StudentProgress } from "@/lib/types";
import { WorldMap } from "@/components/WorldMap";

type Props = {
  progress: StudentProgress;
  selectedRegionId: string;
  onSelectRegion: (region: Region) => void;
  onOpenLesson: (lessonId: number, mode?: "read" | "mission") => void;
  missionByLesson: Map<number, Mission>;
};

export function JourneyView({ progress, selectedRegionId, onSelectRegion, onOpenLesson, missionByLesson }: Props) {
  const selectedRegion = regions.find((region) => region.id === selectedRegionId) ?? regions[0];
  const regionLessons = selectedRegion.lessonIds
    .map((id) => lessonById.get(id))
    .filter((lesson): lesson is NonNullable<typeof lesson> => Boolean(lesson));
  const doneCount = selectedRegion.lessonIds.filter((id) => progress.completedLessons.includes(id)).length;
  const complete = doneCount === selectedRegion.lessonIds.length;

  return (
    <div className="page page--journey">
      <header className="page-head">
        <div>
          <h1>Tám chặng.</h1>
          <p>Chọn một vùng. Mọi chặng đều mở, bạn đi theo nhịp của mình.</p>
        </div>
        <div className="page-head__badge">
          <Icon name="compass" size={17} />
          <div>
            <b>{progress.completedLessons.length}/21</b>
            <small>bài đã ghi dấu</small>
          </div>
        </div>
      </header>

      <section className="card map-stage">
        <WorldMap
          completedLessons={progress.completedLessons}
          selectedId={selectedRegionId}
          onSelect={onSelectRegion}
        />
      </section>

      <div className="journey-grid">
        <aside className="card region-menu">
          <div className="region-menu__list">
            {regions.map((region, index) => {
              const done = region.lessonIds.filter((id) => progress.completedLessons.includes(id)).length;
              const isComplete = done === region.lessonIds.length;
              return (
                <button
                  key={region.id}
                  className={`region-row ${region.id === selectedRegionId ? "is-active" : ""}`}
                  type="button"
                  onClick={() => onSelectRegion(region)}
                  aria-pressed={region.id === selectedRegionId}
                >
                  <span className={`region-row__index ${isComplete ? "is-done" : ""}`}>
                    {isComplete ? <Icon name="check" size={13} strokeWidth={3} /> : String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="region-row__copy">
                    <b>{region.title}</b>
                    <small>{region.sub}</small>
                  </span>
                  <span className="region-row__count">{done}/{region.lessonIds.length}</span>
                  <Icon name="chevron-right" size={15} />
                </button>
              );
            })}
          </div>
        </aside>

        <section className="card region-stage">
          <header className="region-stage__head">
            <div>
              <Kicker>Chặng đang chọn</Kicker>
              <h2>{selectedRegion.title}</h2>
            </div>
            <div className="region-stage__seal">
              <Stamp id={complete ? "✓" : `${doneCount}/${selectedRegion.lessonIds.length}`} label={complete ? "XONG" : "ĐANG ĐI"} done={complete} />
            </div>
          </header>

          <div className="region-route">
            {regionLessons.map((lesson, index) => {
              const done = progress.completedLessons.includes(lesson.id);
              const mission = missionByLesson.get(lesson.id);
              return (
                <article className={`route-stop ${done ? "is-done" : ""}`} key={lesson.id}>
                  <div className="route-stop__rail" aria-hidden="true">
                    <span className={`route-stop__dot ${done ? "is-done" : ""}`}>
                      {done ? <Icon name="check" size={13} strokeWidth={3} /> : index + 1}
                    </span>
                    {index < regionLessons.length - 1 && <i />}
                  </div>
                  <div className="route-stop__body">
                    <span className="route-stop__meta">
                      Bài {String(lesson.id).padStart(2, "0")}
                      {mission && <><span>·</span><Icon name="pin" size={12} /> Nhiệm vụ</>}
                    </span>
                    <h3>{lesson.name.replace(/^Bài \d+ · /, "")}</h3>
                    <button className="button button--small button--forest" type="button" onClick={() => onOpenLesson(lesson.id)}>
                      {done ? "Đọc lại" : "Mở bài"} <Icon name="arrow-right" size={14} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <footer className="region-stage__foot">
            <button className="button button--lime-dark button--full" type="button" onClick={() => onOpenLesson(regionLessons.find((lesson) => !progress.completedLessons.includes(lesson.id))?.id ?? regionLessons[0].id)}>
              {complete ? "Ôn lại chặng đầu" : "Đi tiếp chặng đang dở"} <Icon name="arrow-right" size={16} />
            </button>
          </footer>
        </section>
      </div>
    </div>
  );
}
