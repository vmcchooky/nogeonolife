"use client";

import { Icon } from "@/components/Icon";
import { Kicker, ProgressRing, Stamp } from "@/components/ui";
import { getStudyStats, lastSevenDays } from "@/lib/progress";
import { regionMeta } from "@/lib/regions";
import type { Lesson, Region, StudentProgress } from "@/lib/types";
import { AtlasMap } from "@/components/AtlasMap";

type Props = {
  progress: StudentProgress;
  stats: ReturnType<typeof getStudyStats>;
  nextLesson: Lesson;
  onContinue: () => void;
  onOpenJourney: () => void;
  onOpenPractice: () => void;
  onOpenRegion: (region: Region) => void;
};

function percent(value: number, max: number) {
  return max ? Math.round((value / max) * 100) : 0;
}

export function HomeView({ progress, stats, nextLesson, onContinue, onOpenJourney, onOpenPractice, onOpenRegion }: Props) {
  const week = lastSevenDays(progress);
  const goalDone = Math.min(stats.todayDone, stats.dailyGoal);
  const goalPercent = Math.min(100, Math.round((stats.todayDone / stats.dailyGoal) * 100));

  return (
    <div className="page page--home">
      <section className="hero">
        <div className="hero__glow" aria-hidden="true" />
        <div className="hero__copy">
          <Kicker tone="lime">
            <span className="pulse" /> Địa lí 11 · Kết nối tri thức
          </Kicker>
          <h1>
            Đi qua thế giới,
            <br />
            <em>ghi dấu từng chặng.</em>
          </h1>
          <p className="hero__meta">
            <b>{stats.lessonCount}</b> bài · <b>{stats.totalRegions}</b> vùng
          </p>
          <div className="hero__actions">
            <button className="button button--lime" type="button" onClick={onContinue}>
              Tiếp tục chặng {String(nextLesson.id).padStart(2, "0")} <Icon name="arrow-right" size={17} />
            </button>
            <button className="button button--ghost-light" type="button" onClick={onOpenJourney}>
              <Icon name="map" size={16} /> Mở bản đồ
            </button>
          </div>
        </div>
        <div className="hero__atlas">
          <div className="hero__atlas-head">
            <span><Icon name="compass" size={13} /> TẬP BẢN ĐỒ</span>
            <span>{stats.completedRegions}/{stats.totalRegions} vùng</span>
          </div>
          <AtlasMap
            compact
            regions={regionMeta}
            completedRegions={regionMeta.filter((region) => region.lessonIds.every((id) => progress.completedLessons.includes(id))).map((region) => region.id)}
            onSelect={(region) => onOpenRegion(region as Region)}
          />
        </div>
      </section>

      <div className="home-split">
        <button className="card next-card" type="button" onClick={onContinue}>
          <span className="next-card__copy">
            <span className="next-card__label">Chặng tiếp theo</span>
            <b className="next-card__title">{nextLesson.name.replace(/^Bài \d+ · /, "")}</b>
          </span>
          <Stamp id={nextLesson.id} done={progress.completedLessons.includes(nextLesson.id)} size="sm" />
          <span className="next-card__foot">
            <span className="meter"><i style={{ width: `${percent(progress.completedLessons.length, stats.lessonCount)}%` }} /></span>
            <em>{progress.completedLessons.length}/{stats.lessonCount} bài</em>
            <Icon name="arrow-right" size={16} />
          </span>
        </button>

        <section className="card daily-card">
          <div className="card-head">
            <h2>Hôm nay</h2>
            <span className="daily-card__flame"><Icon name="flame" size={17} /></span>
          </div>
          <div className="daily-card__body">
            <ProgressRing value={goalPercent} size={92} stroke={6} tone="gold" label={`${goalDone} trên ${stats.dailyGoal} nhịp học hôm nay`}>
              <span className="daily-card__ring">
                <strong>{goalDone}<small>/{stats.dailyGoal}</small></strong>
                <em>nhịp</em>
              </span>
            </ProgressRing>
            <div className="week-dots" aria-label="Bảy ngày gần nhất">
              {week.map((day, index) => (
                <span key={day.key} className={day.active ? "is-on" : ""} title={day.key}>
                  {day.active ? <i /> : day.label}
                  {index === week.length - 1 && <em>nay</em>}
                </span>
              ))}
            </div>
          </div>
          <button className="button button--outline button--full" type="button" onClick={onOpenPractice}>
            <Icon name="target" size={16} /> Vào phòng luyện
          </button>
        </section>
      </div>

      <section className="regions-summary" aria-label="Tiến độ tám vùng">
        <div className="regions-summary__copy">
          <span>Tám vùng khám phá</span>
          <b>{stats.completedRegions}/{stats.totalRegions} vùng hoàn thành</b>
        </div>
        <span className="meter meter--thin"><i style={{ width: `${percent(stats.completedRegions, stats.totalRegions)}%` }} /></span>
        <button className="text-link" type="button" onClick={onOpenJourney}>
          Mở bản đồ <Icon name="arrow-right" size={14} />
        </button>
      </section>
    </div>
  );
}
