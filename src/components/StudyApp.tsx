"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Icon, type IconName } from "@/components/Icon";
import LogoMark from "@/components/LogoMark";
import { StatusGlyph } from "@/components/StatusGlyph";
import { BoostGate } from "@/components/BoostGate";
import { HomeView } from "@/components/views/HomeView";
import type { PracticeRequest } from "@/components/views/PracticeView";
import { lessonById, lessons, regionById, regionByLesson, regions } from "@/lib/content";
import { missionByLesson } from "@/lib/missions";
import {
  achievementDefinitions, completeLesson, emptyProgress, getStudyStats,
  LOCAL_PROGRESS_KEY, logActivity, mergeProgress, markAchievementsSeen, markLessonRead, markMissionDone,
  newestUnlocks, normalizeProgress,
  recordAttempt, updateHighlights, updateNote,
} from "@/lib/progress";
import type { Attempt, Mission, PracticeRecord, Profile, Region, StudentProgress } from "@/lib/types";

/* Các màn hình ngoài trang chủ nạp theo yêu cầu: mở app chỉ tải trang
   chủ, phần còn lại (thư viện kèm nội dung bài, phòng luyện kèm ngân
   hàng câu hỏi, hồ sơ, giới thiệu, hộp thoại đăng nhập) vào mới tải. */
function BootSplash() {
  return (
    <div className="boot" role="status" aria-label="Đang mở tập bản đồ">
      <span className="boot__compass">
        <span className="boot__pulse" aria-hidden="true" />
        <LogoMark variant="dark" size={64} />
      </span>
      <div className="boot__text">
        <b>NOGEONOLIFE</b>
        <span className="boot__status">Đang mở tập bản đồ…</span>
        <span className="boot__track" aria-hidden="true"><span className="boot__bar" /></span>
      </div>
    </div>
  );
}

function ViewLoading() {
  return <BootSplash />;
}

const JourneyView = dynamic(() => import("@/components/views/JourneyView").then((m) => m.JourneyView), { loading: ViewLoading });
const LibraryView = dynamic(() => import("@/components/views/LibraryView").then((m) => m.LibraryView), { loading: ViewLoading });
const PracticeView = dynamic(() => import("@/components/views/PracticeView").then((m) => m.PracticeView), { loading: ViewLoading });
const ProfileView = dynamic(() => import("@/components/views/ProfileView").then((m) => m.ProfileView), { loading: ViewLoading });
const AboutView = dynamic(() => import("@/components/views/AboutView").then((m) => m.AboutView), { loading: ViewLoading });
const AuthDialog = dynamic(() => import("@/components/AuthDialog").then((m) => m.AuthDialog), { loading: () => null });

type Page = "home" | "journey" | "library" | "practice" | "profile" | "about";
type LibraryTab = "lessons" | "formulas";
type LessonMode = "read" | "mission";

const navItems: { id: Page; label: string; short: string; icon: IconName }[] = [
  { id: "home", label: "Tổng quan", short: "Nhà", icon: "home" },
  { id: "journey", label: "Hành trình", short: "Bản đồ", icon: "map" },
  { id: "library", label: "Bài học", short: "Bài học", icon: "book-open" },
  { id: "practice", label: "Luyện tập", short: "Luyện", icon: "target" },
];

const pageCopy: Record<Page, { eyebrow: string; title: string }> = {
  home: { eyebrow: "Không gian học", title: "Tổng quan hành trình" },
  journey: { eyebrow: "Tập bản đồ của bạn", title: "Hành trình tám chặng" },
  library: { eyebrow: "Tủ sách Địa lí", title: "Bài học & công thức" },
  practice: { eyebrow: "Thực địa & luyện tập", title: "Phòng luyện" },
  profile: { eyebrow: "Hồ sơ cá nhân", title: "Dấu mốc của bạn" },
  about: { eyebrow: "Giới thiệu", title: "Về Nogeonolife" },
};

function makeAttempt(values: Omit<Attempt, "id" | "date">): Attempt {
  return { ...values, id: crypto.randomUUID(), date: new Date().toISOString() };
}


type NavGlyphName = "home" | "journey" | "library" | "practice" | "profile";

// Bộ glyph duotone do Chooky soạn cho thanh điều hướng: nét mảnh 1.8,
// phần .fill-part lên màu xanh biển nhạt khi mục đang chọn.
function NavGlyph({ name }: { name: NavGlyphName }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (name) {
    case "home":
      return (
        <svg {...common}>
          <path className="fill-part" d="M4 10.5L12 4l8 6.5V19a2 2 0 0 1-2 2h-4v-5.5a2 2 0 0 0-4 0V21H6a2 2 0 0 1-2-2v-8.5z" />
        </svg>
      );
    case "journey":
      return (
        <svg {...common}>
          <circle className="fill-part" cx="12" cy="12" r="9" />
          <polygon points="15.8,8.2 13.4,13.4 10.6,10.6" fill="currentColor" stroke="none" />
          <polygon points="8.2,15.8 10.6,10.6 13.4,13.4" strokeWidth="1.4" />
        </svg>
      );
    case "library":
      return (
        <svg {...common}>
          <path className="fill-part" d="M3 5.5A2.5 2.5 0 0 1 5.5 3H12v16.5H5.5A2.5 2.5 0 0 0 3 22V5.5z" />
          <path className="fill-part" d="M21 5.5A2.5 2.5 0 0 0 18.5 3H12v16.5h6.5A2.5 2.5 0 0 1 21 22V5.5z" />
        </svg>
      );
    case "practice":
      return (
        <svg {...common}>
          <circle className="fill-part" cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4.5" />
          <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case "profile":
      return (
        <svg {...common}>
          <circle className="fill-part" cx="12" cy="8.5" r="3.8" />
          <path className="fill-part" d="M5 20c.8-3.6 3.5-5.5 7-5.5s6.2 1.9 7 5.5" />
        </svg>
      );
  }
}

const MOBILE_GLYPH: Record<string, NavGlyphName> = {
  home: "home",
  journey: "journey",
  library: "library",
  practice: "practice",
};

export function StudyApp() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [page, setPage] = useState<Page>("home");
  const [progress, setProgress] = useState<StudentProgress>(emptyProgress());
  const [profile, setProfile] = useState<Profile | null>(null);
  const [cloudConfigured, setCloudConfigured] = useState(false);
  const [ready, setReady] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [showBoost, setShowBoost] = useState(false);
  const [boostGoogleBusy, setBoostGoogleBusy] = useState(false);
  const [boostError, setBoostError] = useState("");
  const [selectedRegionId, setSelectedRegionId] = useState(regions[0].id);
  const [selectedLessonId, setSelectedLessonId] = useState(lessons[0].id);
  const [libraryTab, setLibraryTab] = useState<LibraryTab>("lessons");
  const [formulaIndex, setFormulaIndex] = useState(0);
  const [searchText, setSearchText] = useState("");
  const [lessonMode, setLessonMode] = useState<LessonMode>("read");
  const [missionChoice, setMissionChoice] = useState<number | null>(null);
  const [missionSubmitted, setMissionSubmitted] = useState(false);
  const [toast, setToast] = useState<{ text: string; tone: "default" | "award" } | null>(null);

  // Hai con trượt vật lý (menu mobile + rail desktop): đo vị trí nút
  // đang chọn rồi cho viên trượt glide tới, đúng nhịp mẫu Ceramic.
  const mobileNavRef = useRef<HTMLElement>(null);
  const sideNavRef = useRef<HTMLElement>(null);
  const [mobileSlider, setMobileSlider] = useState<{ x: number; w: number } | null>(null);
  const [sideSlider, setSideSlider] = useState<{ y: number; h: number } | null>(null);
  const syncSliders = useCallback(() => {
    const mn = mobileNavRef.current;
    const mb = mn?.querySelector<HTMLElement>("button.is-active");
    const nextMobile = mn && mb && mn.clientWidth > 0 ? { x: mb.offsetLeft, w: mb.offsetWidth } : null;
    setMobileSlider((prev) => (prev && nextMobile && prev.x === nextMobile.x && prev.w === nextMobile.w ? prev : nextMobile));
    const sn = sideNavRef.current;
    const sb = sn?.querySelector<HTMLElement>("button.is-active");
    const nextSide = sn && sb && sn.clientWidth > 0 ? { y: sb.offsetTop, h: sb.offsetHeight } : null;
    setSideSlider((prev) => (prev && nextSide && prev.y === nextSide.y && prev.h === nextSide.h ? prev : nextSide));
  }, []);
  // Chạy lại khi app thật sự hiện (ready): lúc boot, hai thanh menu
  // chưa mount nên đo lần đầu sẽ hụt — đó là lỗi viên trượt biến mất
  // sau khi tải lại trang. Thêm một nhịp rAF cho layout kịp ổn định.
  useLayoutEffect(() => {
    syncSliders();
    const raf = requestAnimationFrame(syncSliders);
    return () => cancelAnimationFrame(raf);
  }, [page, ready, syncSliders]);
  useEffect(() => {
    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(syncSliders);
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [syncSliders]);

  // Chrome mobile (header + thanh menu) tự ẩn khi nhàn rỗi: cuộn
  // xuống hoặc đứng yên 3 giây thì rút đi, chạm/cuộn lên là hiện lại.
  const [chromeHidden, setChromeHidden] = useState(false);
  const [chromePage, setChromePage] = useState(page);
  if (chromePage !== page) {
    // Đổi trang là hiện chrome lại (điều chỉnh state ngay khi render).
    setChromePage(page);
    setChromeHidden(false);
  }
  useEffect(() => {
    let anchorY = window.scrollY;
    let idleTimer = 0;
    const armIdle = () => {
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => setChromeHidden(true), 3000);
    };
    const onScroll = () => {
      // So với mốc neo (chỉ dời khi đã quyết định ẩn/hiện) để các
      // bước cuộn mịn nhỏ lẻ vẫn cộng dồn thành một lần đổi hướng.
      const y = window.scrollY;
      if (y < 80 || y < anchorY - 8) {
        setChromeHidden(false);
        anchorY = y;
      } else if (y > anchorY + 8) {
        setChromeHidden(true);
        anchorY = y;
      }
      armIdle();
    };
    const onActivity = () => {
      setChromeHidden(false);
      armIdle();
    };
    armIdle();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", onActivity);
    window.addEventListener("touchstart", onActivity, { passive: true });
    return () => {
      window.clearTimeout(idleTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("touchstart", onActivity);
    };
  }, []);
  const toastTimer = useRef<number | undefined>(undefined);
  const [syncError, setSyncError] = useState(false);
  const [practiceRequest, setPracticeRequest] = useState<PracticeRequest | null>(null);

  const stats = useMemo(() => (ready ? getStudyStats(progress) : null), [ready, progress]);
  // Con dấu chính xác của trang Luyện tập, nay nằm trên thanh header.
  const practiceTotal = progress.attempts.reduce((sum, attempt) => sum + attempt.total, 0);
  const practiceAccuracy = practiceTotal ? Math.round((progress.attempts.reduce((sum, attempt) => sum + attempt.correct, 0) / practiceTotal) * 100) : 0;
  const currentLesson = lessonById.get(selectedLessonId) ?? lessons[0];
  const currentRegion = regionByLesson.get(selectedLessonId) ?? regionById.get(selectedRegionId) ?? regions[0];
  const currentMission = missionByLesson.get(selectedLessonId);
  const selectedRegion = regionById.get(selectedRegionId) ?? regions[0];
  const pageInfo = pageCopy[page];

  const notify = useCallback((text: string, tone: "default" | "award" = "default") => {
    setToast({ text, tone });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  /**
   * Áp dụng một thay đổi tiến độ, đánh dấu thành tựu vừa mở là đã xem và
   * báo ngay tại hành động gây ra nó — không cần effect theo dõi state.
   */
  const applyProgress = useCallback((update: (current: StudentProgress) => StudentProgress) => {
    const next = update(progress);
    const fresh = newestUnlocks(next, progress.seenAchievements);
    setProgress(fresh.length ? markAchievementsSeen(next, fresh.map((item) => item.id)) : next);
    if (fresh.length) notify(`Mở khoá thành tựu: ${fresh[0].title}`, "award");
    return fresh.length > 0;
  }, [notify, progress]);

  /* theme: the inline script in the root layout sets data-theme before
     paint; here we only mirror it into state (one frame later, so the
     first render matches the prerendered HTML) and persist the toggle. */
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((previous) => {
      const next = previous === "dark" ? "light" : "dark";
      if (next === "dark") document.documentElement.dataset.theme = "dark";
      else delete document.documentElement.dataset.theme;
      try {
        localStorage.setItem("ngnl-theme", next);
      } catch {
        /* storage unavailable — the choice lasts for this session only */
      }
      return next;
    });
  }, []);

  /* deep links: /#journey, /#library, /#practice, /#profile */
  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash === "home" || hash === "journey" || hash === "library" || hash === "practice" || hash === "profile" || hash === "about") {
        setPage(hash);
      }
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  /* hydrate: local copy first — the app opens on it immediately;
     the cloud check runs in the background and merges in when it lands */
  useEffect(() => {
    let cancelled = false;
    /* Màn hình chào (boost) chỉ hiện khi cloud bật + chưa đăng nhập +
       chưa bấm dùng thử. Hai điều đầu được ghi nhớ từ lần mở trước
       (ngnl-cloud / ngnl-session): nếu lần này nhiều khả năng màn hình
       chào sẽ hiện, giữ nguyên màn hình chờ tới khi kiểm tra xong —
       không để lóe trang đang học dở rồi mới bị che. Có chốt an toàn
       2,5 giây: mạng treo thì app vẫn mở từ bản local. */
    let holdForAuth = false;
    try {
      holdForAuth = localStorage.getItem("ngnl-cloud") !== "0"
        && localStorage.getItem("ngnl-session") !== "1"
        && sessionStorage.getItem("ngnl-boost-skip") !== "1";
    } catch { /* storage bị chặn: coi như lần mở đầu */ }
    let failsafe: number | undefined;
    async function hydrate() {
      let local = emptyProgress();
      try {
        const stored = localStorage.getItem(LOCAL_PROGRESS_KEY);
        if (stored) local = normalizeProgress(JSON.parse(stored));
      } catch { /* start a fresh journey when the browser copy is damaged */ }

      if (cancelled) return;
      const withSeen = markAchievementsSeen(local, Object.keys(local.achievementUnlocks));
      setProgress(withSeen);
      const firstOpen = lessons.find((lesson) => !withSeen.completedLessons.includes(lesson.id));
      if (firstOpen) {
        setSelectedLessonId(firstOpen.id);
        setSelectedRegionId(regionByLesson.get(firstOpen.id)?.id ?? regions[0].id);
      }
      if (!holdForAuth) setReady(true);
      else failsafe = window.setTimeout(() => { if (!cancelled) setReady(true); }, 2500);

      try {
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        const auth = await response.json();
        if (cancelled) return;
        try {
          localStorage.setItem("ngnl-cloud", auth.configured ? "1" : "0");
          localStorage.setItem("ngnl-session", auth.profile ? "1" : "0");
        } catch { /* ignore */ }
        setCloudConfigured(Boolean(auth.configured));
        if (auth.profile) {
          setProfile(auth.profile as Profile);
          const saved = await fetch("/api/progress", { cache: "no-store" });
          if (saved.ok && !cancelled) {
            const cloud = await saved.json();
            const cloudProgress = normalizeProgress(cloud.progress);
            /* Merge against the LATEST local state, not the boot snapshot:
               the student may already have studied during the round trip. */
            setProgress((prev) => {
              const merged = mergeProgress(prev, cloudProgress);
              return markAchievementsSeen(merged, Object.keys(merged.achievementUnlocks));
            });
          }
        }
        if (auth.configured && !auth.profile && sessionStorage.getItem("ngnl-boost-skip") !== "1") {
          setShowBoost(true);
        }
      } catch { /* offline: the local copy is the source of truth */ }
      if (!cancelled) setReady(true);
    }
    void hydrate();
    return () => { cancelled = true; if (failsafe) window.clearTimeout(failsafe); };
  }, []);

  /* persist: one debounced writer for both guests (localStorage) and
     signed-in students (cloud PUT) — typing a note used to stringify
     and write the whole progress object on every keystroke */
  const progressRef = useRef(progress);
  useEffect(() => {
    if (!ready) return;
    progressRef.current = progress;
    const timer = window.setTimeout(() => {
      if (!profile) {
        try { localStorage.setItem(LOCAL_PROGRESS_KEY, JSON.stringify(progress)); } catch { /* storage full/blocked */ }
        return;
      }
      void (async () => {
        try {
          const response = await fetch("/api/progress", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ progress }),
          });
          setSyncError(!response.ok);
          if (response.ok) {
            const body = await response.json().catch(() => null) as { progress?: unknown } | null;
            if (body?.progress) {
              const merged = mergeProgress(progress, normalizeProgress(body.progress));
              if (JSON.stringify(merged) !== JSON.stringify(progress)) setProgress(merged);
            }
          }
        } catch { setSyncError(true); }
      })();
    }, 700);
    return () => window.clearTimeout(timer);
  }, [progress, profile, ready]);

  /* flush the guest copy synchronously if the tab closes mid-debounce
     (only once the app is ready — before that the ref still holds the
     empty initial state and would wipe the stored copy) */
  useEffect(() => {
    if (!ready || profile) return;
    const flush = () => {
      try { localStorage.setItem(LOCAL_PROGRESS_KEY, JSON.stringify(progressRef.current)); } catch { /* ignore */ }
    };
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
  }, [ready, profile]);

  /* one-shot icon motion: calm at rest, one physical cycle per pointer entry */
  useEffect(() => {
    if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timings = { x: 560, xy: 560, spin: 720, pop: 540 } as const;
    const onPointerOver = (event: PointerEvent) => {
      const target = event.target as Element | null;
      const trigger = target?.closest("button, a, [role='button']");
      if (!trigger) return;
      const related = event.relatedTarget as Node | null;
      if (related && trigger.contains(related)) return;
      const icon = trigger.querySelector<SVGElement>("[data-icon-motion]");
      const kind = icon?.dataset.iconMotion as keyof typeof timings | undefined;
      if (!icon || !kind || icon.dataset.motionBusy) return;
      icon.dataset.motionBusy = "1";
      const frames: Keyframe[] =
        kind === "spin"
          ? [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }]
          : kind === "pop"
            ? [{ transform: "none" }, { transform: "scale(1.16)", offset: 0.45 }, { transform: "none" }]
            : [{ transform: "none" }, { transform: kind === "xy" ? "translate(3px, -3px)" : "translateX(3px)", offset: 0.45 }, { transform: "none" }];
      icon
        .animate(frames, { duration: timings[kind], easing: "cubic-bezier(0.22, 1, 0.36, 1)" })
        .finished.catch(() => undefined)
        .finally(() => { delete icon.dataset.motionBusy; });
    };
    document.addEventListener("pointerover", onPointerOver);
    return () => document.removeEventListener("pointerover", onPointerOver);
  }, []);

  function navigate(next: Page) {
    setPage(next);
    if (typeof window !== "undefined") {
      const hash = next === "home" ? window.location.pathname : `#${next}`;
      window.history.replaceState(null, "", hash);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goToLesson(lessonId: number, mode: LessonMode = "read") {
    setSelectedLessonId(lessonId);
    setSelectedRegionId(regionByLesson.get(lessonId)?.id ?? regions[0].id);
    setMissionChoice(null);
    setMissionSubmitted(false);
    setLessonMode(mode);
    setLibraryTab("lessons");
    navigate("library");
  }

  function selectRegion(region: Region) {
    setSelectedRegionId(region.id);
    const available = region.lessonIds.find((id) => lessonById.has(id));
    if (available) {
      setSelectedLessonId(available);
      setMissionChoice(null);
      setMissionSubmitted(false);
    }
  }

  function openRegion(region: Region) {
    selectRegion(region);
    navigate("journey");
  }

  function openPractice(focus?: PracticeRequest["focus"], regionId?: string, lessonId?: number) {
    setPracticeRequest(focus ? { focus, regionId, lessonId, nonce: Date.now() } : null);
    navigate("practice");
  }

  function submitMission() {
    if (!currentMission || missionChoice == null || missionSubmitted) return;
    const correct = missionChoice === currentMission.answer;
    notify(correct ? "+6 điểm khám phá cho nhiệm vụ chính xác." : "Đã lưu lượt này.");
    applyProgress((current) => logActivity(recordAttempt(current, makeAttempt({
      kind: "mission",
      lessonId: selectedLessonId,
      topic: currentMission.regionLabel,
      correct: correct ? 1 : 0,
      total: 1,
      score: correct ? 10 : 0,
      answer: currentMission.options[missionChoice],
      correctAnswer: currentMission.options[currentMission.answer],
      question: currentMission.prompt,
      explanation: currentMission.explanation,
    })), 1));
    setMissionSubmitted(true);
    // Xong bài cần đủ hai vế: đọc tới cuối VÀ làm xong nhiệm vụ.
    // Vế nhiệm vụ chốt ở đây; nếu vế đọc đã có thì hoàn thành luôn.
    if (correct) {
      const readOk = progress.completedLessons.includes(selectedLessonId) || progress.readLessons.includes(selectedLessonId);
      applyProgress((current) => {
        const marked = markMissionDone(current, selectedLessonId);
        return readOk ? completeLesson(marked, selectedLessonId) : marked;
      });
    }
  }

  function finishPractice(records: PracticeRecord[], focus: PracticeRequest["focus"]) {
    if (!records.length) return;
    const correct = records.filter((record) => record.correct).length;
    const focusTitle: Record<PracticeRequest["focus"], string> = {
      mixed: "Lượt tổng hợp",
      skills: "Kỹ năng tính toán",
      data: "Đọc dữ liệu",
      region: "Ôn theo chặng",
    };
    const wrongTopics = [...new Set(records.filter((record) => !record.correct).map((record) => record.question.topic))];
    const attempt = makeAttempt({
      kind: "quiz",
      topic: focusTitle[focus],
      correct,
      total: records.length,
      score: Math.round((correct / records.length) * 10 * 10) / 10,
      question: `${records.length} câu · ${correct} câu chính xác`,
      explanation: wrongTopics.length
        ? `Nên xem lại: ${wrongTopics.slice(0, 3).join(" · ")}`
        : "Đúng toàn bộ câu trong lượt luyện này.",
    });
    notify(`${focus === "region" ? "Lượt ôn chặng" : "Lượt luyện"} đã lưu · +${correct * 6} XP`);
    applyProgress((current) => logActivity(recordAttempt(current, attempt), 1));
  }

  async function handleAuthSuccess(nextProfile: Profile) {
    setShowBoost(false);
    setCloudConfigured(true);
    setSyncError(false);
    try {
      const response = await fetch("/api/progress", { cache: "no-store" });
      if (response.ok) {
        const body = await response.json();
        const merged = mergeProgress(progress, normalizeProgress(body.progress));
        setProgress(markAchievementsSeen(merged, Object.keys(merged.achievementUnlocks)));
      }
    } catch { setSyncError(true); }
    setProfile(nextProfile);
    try {
      localStorage.setItem("ngnl-cloud", "1");
      localStorage.setItem("ngnl-session", "1");
    } catch { /* ignore */ }
    notify(`Chào mừng, ${nextProfile.displayName}!`);
  }

  async function logOut() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    try { localStorage.setItem("ngnl-session", "0"); } catch { /* ignore */ }
    setProfile(null);
    if (cloudConfigured) {
      sessionStorage.removeItem("ngnl-boost-skip");
      setShowBoost(true);
    }
    setProgress(emptyProgress());
    localStorage.removeItem(LOCAL_PROGRESS_KEY);
    setPage("home");
    notify("Đã đăng xuất.");
  }

  const nextLesson = useMemo(() => {
    const incomplete = lessons.find((lesson) => !progress.completedLessons.includes(lesson.id));
    return incomplete ?? lessons[0];
  }, [progress.completedLessons]);

  if (!ready || !stats) {
    return <BootSplash />;
  }

  async function boostGoogle() {
    setBoostError("");
    setBoostGoogleBusy(true);
    try {
      /* Supabase SDK chỉ nạp khi thật sự bấm đăng nhập Google —
         khách học thường không bao giờ phải tải phần này. */
      const { signInWithGoogle } = await import("@/lib/supabase/client");
      await signInWithGoogle();
    } catch (reason) {
      setBoostError(reason instanceof Error ? reason.message : "Chưa thể mở đăng nhập Google lúc này.");
      setBoostGoogleBusy(false);
    }
  }

  function boostGuest() {
    sessionStorage.setItem("ngnl-boost-skip", "1");
    setShowBoost(false);
  }

  if (showBoost && !profile) {
    return (
      <>
        <BoostGate
          googleBusy={boostGoogleBusy}
          error={boostError}
          onGoogle={boostGoogle}
          onUsername={() => setAuthOpen(true)}
          onGuest={boostGuest}
        />
        <AuthDialog open={authOpen} configured={cloudConfigured} onClose={() => setAuthOpen(false)} onSuccess={handleAuthSuccess} />
      </>
    );
  }

  const completedPercent = Math.round((progress.completedLessons.length / lessons.length) * 100);

  return (
    <div className={`app${chromeHidden ? " is-chrome-hidden" : ""}`}>
      <aside className="sidebar">
        <button className="brand" type="button" onClick={() => navigate("home")}>
          <span className="brand__mark" aria-hidden="true"><LogoMark variant="dark" size={38} /></span>
          <span className="brand__word">
            NOGEONO<b>LIFE</b>
            <small>HÀNH TRÌNH ĐỊA LÍ 11</small>
          </span>
        </button>

        <nav className="side-nav" aria-label="Điều hướng chính" ref={sideNavRef}>
          <span className="side-nav__slider" aria-hidden="true" style={sideSlider ? { transform: `translateY(${sideSlider.y}px)`, height: sideSlider.h, opacity: 1 } : { opacity: 0 }} />
          {navItems.map(({ id, label, icon: iconName }) => (
            <button key={id} className={`side-link ${page === id ? "is-active" : ""}`} type="button" onClick={() => { if (id === "practice") setPracticeRequest(null); navigate(id); }}>
              <Icon name={iconName} size={17} />
              <span>{label}</span>
              {id === "journey" && <em>{stats.completedRegions}/{stats.totalRegions}</em>}
              {id === "practice" && <em>{progress.attempts.length}</em>}
            </button>
          ))}
        </nav>

        <div className="side-progress">
          <div className="side-progress__head">
            <span>Hành trình</span>
            <b>{progress.completedLessons.length}/{lessons.length} bài</b>
          </div>
          <div className="meter meter--dark"><i style={{ width: `${completedPercent}%` }} /></div>
        </div>

        <div className="sidebar__bottom">
          <button className="profile-mini" type="button" onClick={() => navigate("profile")}>
            <span className="avatar">{profile?.avatarUrl ? <img src={profile.avatarUrl} alt="" /> : (profile?.displayName ?? "N").slice(0, 1).toLocaleUpperCase("vi")}</span>
            <span className="profile-mini__copy">
              <b>{profile?.displayName ?? "Nhà thám hiểm"}</b>
              {profile && <small>@{profile.username}</small>}
            </span>
            <Icon name="chevron-right" size={15} />
          </button>
          <div className="sync-note">
            <StatusGlyph state={profile ? (syncError ? "warning" : "online") : "local"} />
            {profile ? (syncError ? "Chưa đồng bộ được" : "Tiến độ đã lưu") : "Bản xem thử trên thiết bị"}
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topbar__crumb">
            <span>NOGEONOLIFE</span>
            <Icon name="chevron-right" size={12} />
            <b>{pageInfo.title}</b>
          </div>
          <div className="topbar__actions">
            <span className="xp-pill"><Icon name="star" size={13} filled /> <b>{stats.xp}</b> XP</span>
            <button
              className="theme-toggle"
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Chuyển sang nền sáng" : "Chuyển sang nền tối để học đêm"}
            >
              <Icon name={theme === "dark" ? "sun" : "moon"} size={15} />
            </button>
            <button className="top-avatar" type="button" onClick={() => navigate("profile")} aria-label="Mở hồ sơ">
              {profile?.avatarUrl ? <img src={profile.avatarUrl} alt="" /> : (profile?.displayName ?? "N").slice(0, 1).toLocaleUpperCase("vi")}
            </button>
          </div>
        </header>

        <div className="content">
          {page === "home" && (
            <HomeView
              progress={progress}
              stats={stats}
              nextLesson={nextLesson}
              onContinue={() => goToLesson(nextLesson.id)}
              onOpenJourney={() => navigate("journey")}
              onOpenPractice={() => openPractice("mixed")}
              onOpenRegion={openRegion}
            />
          )}

          {page === "journey" && (
            <JourneyView
              progress={progress}
              selectedRegionId={selectedRegion.id}
              onSelectRegion={selectRegion}
              onOpenLesson={goToLesson}
              missionByLesson={missionByLesson as Map<number, Mission>}
            />
          )}

          {page === "library" && (
            <LibraryView
              progress={progress}
              selectedLessonId={currentLesson.id}
              region={currentRegion}
              search={searchText}
              tab={libraryTab}
              formulaIndex={formulaIndex}
              lessonMode={lessonMode}
              mission={currentMission}
              missionChoice={missionChoice}
              missionSubmitted={missionSubmitted}
              onSelectLesson={(id) => { setSelectedLessonId(id); setLessonMode("read"); setMissionChoice(null); setMissionSubmitted(false); }}
              onSearch={setSearchText}
              onTab={setLibraryTab}
              onFormula={setFormulaIndex}
              onLessonMode={setLessonMode}
              onChooseMission={(index) => {
                if (index < 0) { setMissionChoice(null); setMissionSubmitted(false); }
                else setMissionChoice(index);
              }}
              onSubmitMission={submitMission}
              onReadToEnd={(id) => {
                // Vế đọc chốt ở đây; hoàn thành khi vế nhiệm vụ cũng đã có
                // ( bài không có nhiệm vụ thì vế này tự đủ ).
                const missionOk = progress.completedLessons.includes(id)
                  || !missionByLesson.has(id)
                  || progress.missionsDone.includes(id);
                const unlocked = applyProgress((current) => {
                  const marked = markLessonRead(current, id);
                  return missionOk ? completeLesson(marked, id) : marked;
                });
                if (missionOk && !progress.completedLessons.includes(id) && !unlocked) {
                  notify("Con dấu mới đã được thêm vào hành trình.");
                }
              }}
              onNote={(value) => setProgress((current) => updateNote(current, selectedLessonId, value))}
              onAddHighlight={(text) => setProgress((current) => updateHighlights(current, selectedLessonId, [...(current.highlights[selectedLessonId] ?? []), text]))}
              onRemoveHighlight={(text) => setProgress((current) => updateHighlights(current, selectedLessonId, (current.highlights[selectedLessonId] ?? []).filter((item) => item !== text)))}
            />
          )}

          {page === "practice" && (
            <PracticeView
              key={practiceRequest?.nonce ?? "practice"}
              request={practiceRequest}
              stats={{
                accuracy: practiceAccuracy,
                correctAnswers: progress.attempts.reduce((sum, attempt) => sum + attempt.correct, 0),
                totalAnswers: practiceTotal,
                completedPercent,
                completedLessons: progress.completedLessons.length,
                totalLessons: lessons.length,
              }}
              onFinish={finishPractice}
              onGoHome={() => navigate("home")}
              onOpenLesson={(id) => goToLesson(id)}
            />
          )}

          {page === "profile" && (
            <ProfileView
              progress={progress}
              stats={stats}
              profile={profile}
              onLogin={() => setAuthOpen(true)}
              onLogout={logOut}
              onAbout={() => navigate("about")}
            />
          )}

          {page === "about" && (
            <AboutView
              onStart={() => navigate("journey")}
            />
          )}
        </div>

        {/* Trang About đã có footer riêng trong nội dung của nó. */}
        {page !== "about" && (
          <footer className="page-footer">
            <span>NOGEONOLIFE · Địa lí 11 · Kết nối tri thức</span>
          </footer>
        )}
      </main>

      <nav className="mobile-nav" aria-label="Điều hướng trên điện thoại" ref={mobileNavRef}>
        <span className="mobile-nav__slider" aria-hidden="true" style={mobileSlider ? { transform: `translateX(${mobileSlider.x}px)`, width: mobileSlider.w, opacity: 1 } : { opacity: 0 }} />
        {navItems.map(({ id, short }) => (
          <button key={id} className={page === id ? "is-active" : ""} type="button" onClick={() => { if (id === "practice") setPracticeRequest(null); navigate(id); }} aria-current={page === id ? "page" : undefined}>
            <NavGlyph name={MOBILE_GLYPH[id]} />
            <span>{short}</span>
          </button>
        ))}
        <button className={page === "profile" ? "is-active" : ""} type="button" onClick={() => navigate("profile")} aria-current={page === "profile" ? "page" : undefined}>
          <NavGlyph name="profile" />
          <span>Hồ sơ</span>
        </button>
      </nav>

      <AuthDialog open={authOpen} configured={cloudConfigured} onClose={() => setAuthOpen(false)} onSuccess={handleAuthSuccess} />

      <div className={`toast ${toast ? "is-visible" : ""} ${toast?.tone === "award" ? "toast--award" : ""}`} role="status" aria-live="polite">
        <Icon name={toast?.tone === "award" ? "trophy" : "flame"} size={16} />
        <span>{toast?.text ?? ""}</span>
      </div>

      <span className="sr-only" aria-live="polite">
        {achievementDefinitions.length} thành tựu trong bộ sưu tập.
      </span>
    </div>
  );
}
