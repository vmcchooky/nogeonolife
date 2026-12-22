"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import type { Profile } from "@/lib/types";

type Stats = { lessonsDone?: number; questionsDone?: number; accuracy?: number; regionsDone?: number };
type TopEntry = Stats & { rank: number; displayName: string; xp: number; levelTitle: string; isAnonymous?: boolean; isMe: boolean };
type Me = Stats & { rank: number; xp: number; levelTitle: string; isPublic: boolean; totalPublic: number };

function ProgressDetail({ stats, open }: { stats: Stats; open: boolean }) {
  return (
    <span className={`leaderboard__collapse ${open ? "is-open" : ""}`} aria-hidden={!open}>
    <span className="leaderboard__detail">
      <span><b>{stats.lessonsDone ?? 0}/21</b> bài hoàn thành</span>
      <span><b>{stats.questionsDone ?? 0}</b> câu đã làm</span>
      <span><b>{stats.accuracy ?? 0}%</b> chính xác</span>
      <span><b>{stats.regionsDone ?? 0}/8</b> vùng đã mở</span>
    </span>
    </span>
  );
}
type Board = { configured: boolean; top: TopEntry[]; me: Me | null };

type Props = {
  profile: Profile | null;
  onLogin: () => void;
};

export function LeaderboardCard({ profile, onLogin }: Props) {
  const [board, setBoard] = useState<Board | null>(null);
  const [failed, setFailed] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [openKey, setOpenKey] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/leaderboard", { cache: "no-store" });
      if (!response.ok) throw new Error("leaderboard");
      setBoard((await response.json()) as Board);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    fetch("/api/leaderboard", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("leaderboard");
        return (await response.json()) as Board;
      })
      .then((data) => { if (alive) { setBoard(data); setFailed(false); } })
      .catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; };
  }, [profile?.username]);

  async function toggle(next: boolean) {
    /* Đổi ngay trên màn hình, không chờ máy chủ rồi tải lại cả bảng;
       lỗi thì trả về trạng thái cũ. */
    const previous = board;
    setBoard((current) => current && current.me ? {
      ...current,
      me: { ...current.me, isPublic: next },
      top: current.top.map((entry) => entry.isMe
        ? { ...entry, isAnonymous: !next, displayName: next ? (profile?.displayName ?? entry.displayName) : entry.displayName }
        : entry),
    } : current);
    setToggling(true);
    try {
      const response = await fetch("/api/leaderboard", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ public: next }),
      });
      if (!response.ok) throw new Error("toggle");
      const result = (await response.json()) as { displayName?: string | null };
      if (result.displayName) {
        setBoard((current) => current ? {
          ...current,
          top: current.top.map((entry) => entry.isMe
            ? { ...entry, displayName: result.displayName as string, isAnonymous: !next }
            : entry),
        } : current);
      }
    } catch {
      setBoard(previous);
      setFailed(true);
    } finally {
      setToggling(false);
    }
  }

  const me = board?.me ?? null;
  const meInTop = Boolean(board?.top.some((entry) => entry.isMe));

  return (
    <section className="card leaderboard" aria-label="Bảng xếp hạng XP">
      <div className="section-head">
        <h2>Bảng xếp hạng</h2>
        <span className="counter">Top 10 XP</span>
      </div>

      {failed && !board ? (
        <div className="empty-state">
          <Icon name="trophy" size={22} />
          <b>Chưa tải được bảng xếp hạng</b>
          <button className="button button--outline" type="button" onClick={() => void load()}>Thử lại</button>
        </div>
      ) : !board ? (
        <p className="leaderboard__note">Đang tải bảng xếp hạng…</p>
      ) : !board.configured ? (
        <p className="leaderboard__note">Bảng xếp hạng cần tài khoản trực tuyến. Hãy đăng nhập để tham gia.</p>
      ) : (
        <>
          {board.top.length ? (
            <ol className="leaderboard__list">
              {board.top.map((entry) => {
                const key = `${entry.rank}-${entry.displayName}`;
                const open = openKey === key;
                return (
                  <li key={key} className={`leaderboard__item ${entry.isMe ? "is-me" : ""}`}>
                    <button
                      type="button"
                      className="leaderboard__row"
                      aria-expanded={open}
                      onClick={() => setOpenKey(open ? null : key)}
                    >
                      <span className={`leaderboard__rank ${entry.rank <= 3 ? "is-podium" : ""}`}>{entry.rank}</span>
                      <span className="leaderboard__name">
                        <b>{entry.displayName}{entry.isMe ? " (bạn)" : ""}</b>
                        <small>{entry.levelTitle}{entry.isAnonymous ? " · ẩn danh" : ""}</small>
                      </span>
                      <span className="leaderboard__xp">{entry.xp} XP</span>
                      <span className={`leaderboard__chevron ${open ? "is-open" : ""}`} aria-hidden="true">›</span>
                    </button>
                    <ProgressDetail stats={entry} open={open} />
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="leaderboard__note">Chưa có ai trên bảng. Học bài đầu tiên để mở bảng xếp hạng.</p>
          )}

          {profile && me ? (
            <>
              {!meInTop && (
                <div className="leaderboard__me">
                  <button
                    type="button"
                    className="leaderboard__row"
                    aria-expanded={openKey === "me"}
                    onClick={() => setOpenKey(openKey === "me" ? null : "me")}
                  >
                    <span className="leaderboard__rank">{me.rank}</span>
                    <span className="leaderboard__name">
                      <b>Bạn{me.isPublic ? "" : " (ẩn danh)"}</b>
                      <small>{me.isPublic ? me.levelTitle : `${me.levelTitle} · bật công khai để hiện tên thật`}</small>
                    </span>
                    <span className="leaderboard__xp">{me.xp} XP</span>
                    <span className={`leaderboard__chevron ${openKey === "me" ? "is-open" : ""}`} aria-hidden="true">›</span>
                  </button>
                  <ProgressDetail stats={me} open={openKey === "me"} />
                </div>
              )}
              <label className="leaderboard__toggle">
                <span>
                  <b>Hiện tên trên bảng xếp hạng</b>
                </span>
                <input
                  type="checkbox"
                  checked={me.isPublic}
                  disabled={toggling}
                  onChange={(event) => void toggle(event.target.checked)}
                />
              </label>
            </>
          ) : (
            <div className="leaderboard__guest">
              <p>Đăng nhập để xem hạng của bạn và tham gia bảng xếp hạng.</p>
              <button className="button button--forest" type="button" onClick={onLogin}>
                Đăng nhập <Icon name="arrow-right" size={15} />
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
