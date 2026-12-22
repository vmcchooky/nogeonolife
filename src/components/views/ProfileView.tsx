"use client";

import { Icon } from "@/components/Icon";
import { LeaderboardCard } from "@/components/LeaderboardCard";
import { StatusGlyph } from "@/components/StatusGlyph";
import { achievementIcons, AchievementSeal, LevelRing } from "@/components/ui";
import { achievementStatus, getStudyStats } from "@/lib/progress";
import type { Profile, StudentProgress } from "@/lib/types";

type Props = {
  progress: StudentProgress;
  stats: ReturnType<typeof getStudyStats>;
  profile: Profile | null;
  onLogin: () => void;
  onLogout: () => void;
  onAbout: () => void;
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("vi-VN", { day: "numeric", month: "short" });
}

function dateParts(value: string) {
  const date = new Date(value);
  return {
    day: date.toLocaleDateString("vi-VN", { day: "2-digit" }),
    month: `THG ${date.getMonth() + 1}`,
  };
}

export function ProfileView({ progress, stats, profile, onLogin, onLogout, onAbout }: Props) {
  const achievements = achievementStatus(progress);
  const unlockedCount = achievements.filter((item) => item.unlocked).length;
  const recent = progress.attempts.slice(0, 6);

  return (
    <div className="page page--profile">
      <section className="profile-hero">
        <div className="profile-hero__identity">
          <span className="profile-hero__avatar">{profile?.avatarUrl ? <img src={profile.avatarUrl} alt="" /> : (profile?.displayName ?? "N").slice(0, 1).toLocaleUpperCase("vi")}</span>
          <div>
            <h1>{profile?.displayName ?? "Nhà thám hiểm"}</h1>
            {profile ? <p>@{profile.username}</p> : null}
          </div>
        </div>
        <div className="profile-hero__level">
          <LevelRing level={stats.level} xp={stats.xp} progress={stats.levelProgress} size={118} inverted />
          <div>
            <span className="profile-hero__rank">{stats.levelTitle}</span>
            <p>{stats.nextLevel ? `${Math.max(0, stats.nextLevel.min - stats.xp)} XP tới ${stats.nextLevel.title}` : "Cấp cao nhất"}</p>
          </div>
        </div>
        <div className="profile-hero__stats">
          <div><Icon name="flame" size={36} /><b>{stats.streak}</b><span>ngày liên tiếp</span></div>
          <div><Icon name="trophy" size={36} /><b>{unlockedCount}<small>/6</small></b><span>thành tựu</span></div>
        </div>
      </section>

      <div className="profile-grid">
        <section className="card achievements-wall">
          <div className="section-head">
            <h2>Bộ sưu tập</h2>
            <span className="counter">{unlockedCount}/6</span>
          </div>
          <div className="achievements-wall__grid">
            {achievements.map(({ definition, unlocked, unlockedAt }) => {
              const iconName = achievementIcons[definition.id] ?? "award";
              const stamp = unlocked && unlockedAt ? dateParts(unlockedAt) : null;
              return (
                <article className={`achievement-tile ${unlocked ? "is-open" : ""}`} key={definition.id}>
                  <AchievementSeal icon={iconName} unlocked={unlocked} size="lg" />
                  <div className="achievement-tile__copy">
                    <b>{definition.title}</b>
                    {unlocked ? (
                      <p>{definition.description}</p>
                    ) : (
                      <span className="sr-only">Chưa mở</span>
                    )}
                  </div>
                  {stamp && (
                    <time className="achievement-tile__date" dateTime={unlockedAt}>
                      <b>{stamp.day}</b>
                      <span>{stamp.month}</span>
                    </time>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <div className="profile-side">
          <section className="card account-card">
            <div className="card-head">
              <h2>{profile ? "Đã kết nối" : "Bản xem thử"}</h2>
              <StatusGlyph state={profile ? "online" : "local"} />
            </div>
            {profile && <p>Tiến độ đồng bộ giữa các thiết bị.</p>}
            {profile ? (
              <button className="button button--outline button--full" type="button" onClick={onLogout}>
                <Icon name="logout" size={15} /> Đăng xuất
              </button>
            ) : (
              <button className="button button--forest button--full" type="button" onClick={onLogin}>
                Đăng nhập <Icon name="arrow-right" size={15} />
              </button>
            )}
          </section>

          <section className="card snapshot-card">
            <div className="snapshot-card__rows">
              <div><Icon name="pin" size={20} /><span>Bài đã ghi dấu</span><b>{progress.completedLessons.length}/21</b></div>
              <div><Icon name="compass" size={20} /><span>Vùng hoàn thành</span><b>{stats.completedRegions}/8</b></div>
              <div><Icon name="target" size={20} /><span>Độ chính xác</span><b>{stats.accuracy}%</b></div>
              <div><Icon name="notebook" size={20} /><span>Ghi chú</span><b>{Object.values(progress.notes).filter(Boolean).length}</b></div>
            </div>
          </section>
        </div>
      </div>

      <LeaderboardCard profile={profile} onLogin={onLogin} />

      <section className="card history">
        <div className="section-head">
          <h2>Hoạt động gần đây</h2>
          <span className="counter">{progress.attempts.length} lượt</span>
        </div>
        {recent.length ? (
          <div className="history__list">
            {recent.map((attempt) => (
              <article className="history-row" key={attempt.id}>
                <span className={`history-row__icon ${attempt.correct ? "is-correct" : "is-wrong"}`}>
                  {attempt.kind === "mission" ? <Icon name="pin" size={15} /> : attempt.correct ? <Icon name="check-circle" size={15} /> : <Icon name="target" size={15} />}
                </span>
                <div className="history-row__copy">
                  <b>{attempt.question ?? attempt.topic}</b>
                  <small>{attempt.topic} · {formatDate(attempt.date)}</small>
                </div>
                <span className={`history-row__score ${attempt.correct ? "is-correct" : "is-wrong"}`}>{attempt.score}<small>/10</small></span>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Icon name="notebook" size={22} />
            <b>Chưa có hoạt động nào</b>
          </div>
        )}
      </section>

      <button className="about-link" type="button" onClick={onAbout}>
        <span className="about-link__icon"><Icon name="compass" size={19} /></span>
        <span className="about-link__copy">
          <b>Về Nogeonolife</b>
          <small>Câu chuyện và những người thực hiện</small>
        </span>
        <Icon name="arrow-right" size={16} />
      </button>
    </div>
  );
}
