"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LessonSpeaker, type SpeechState } from "@/lib/speech";

/* Nút tròn phát/dừng đọc bài học, ghim góc phải dưới (trên menu mobile).
   Mẫu nút đặc + chuyển icon play/pause do Chooky chọn, màu theo hệ Holst. */
export function SpeechFab({
  lessonId,
  getText,
  suppressed = false,
}: {
  lessonId: number;
  getText: () => string;
  /* Đang bôi đen để lưu highlight: ẩn nút đi, kẻo đè lên thanh Lưu highlight. */
  suppressed?: boolean;
}) {
  const speakerRef = useRef<LessonSpeaker | null>(null);
  const [state, setState] = useState<SpeechState>("idle");
  const [hidden, setHidden] = useState(false);
  const [holding, setHolding] = useState(false);
  const holdTimer = useRef(0);
  const holdFired = useRef(false);
  const [supported] = useState(
    () => typeof window !== "undefined" && "speechSynthesis" in window,
  );

  useEffect(() => {
    const speaker = new LessonSpeaker();
    speaker.onStateChange = setState;
    speakerRef.current = speaker;
    return () => {
      speaker.stop();
      speakerRef.current = null;
    };
  }, []);

  /* Nhàn rỗi 3 giây thì nút trượt ẩn sang phải; chạm/cuộn/di chuột là hiện lại. */
  useEffect(() => {
    let timer = 0;
    const arm = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setHidden(true), 3000);
    };
    const wake = () => {
      setHidden(false);
      arm();
    };
    arm();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("touchstart", wake, { passive: true });
    window.addEventListener("pointerdown", wake);
    window.addEventListener("mousemove", wake, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("touchstart", wake);
      window.removeEventListener("pointerdown", wake);
      window.removeEventListener("mousemove", wake);
    };
  }, []);

  /* Đổi bài là dừng đọc bài cũ. */
  useEffect(() => {
    speakerRef.current?.stop();
  }, [lessonId]);

  /* Bấm giữ ~0,55 giây: nghe lại từ đầu bài. Nhả tay trước mốc đó thì
     vẫn là bấm thường (phát/dừng); click theo sau một lần giữ đã kích
     hoạt phải được nuốt đi để không phát/dừng chồng lên. */
  const beginHold = () => {
    holdFired.current = false;
    setHolding(true);
    window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => {
      holdFired.current = true;
      setHolding(false);
      speakerRef.current?.restart(getText());
    }, 550);
  };
  const endHold = () => {
    window.clearTimeout(holdTimer.current);
    setHolding(false);
  };
  useEffect(() => () => window.clearTimeout(holdTimer.current), []);

  if (!supported) return null;

  const playing = state === "playing";
  const label = playing ? "Tạm dừng đọc" : state === "paused" ? "Nghe tiếp" : "Nghe đọc bài học";
  const title = state === "idle" ? label : `${label} · Bấm giữ để nghe lại từ đầu`;

  /* Portal ra body: .page có animation transform nên position: fixed
     bên trong nó sẽ neo theo khung trang thay vì màn hình. */
  return createPortal(
    <button
      type="button"
      className={`tts-fab ${playing ? "is-playing" : ""} ${state === "paused" ? "is-active" : ""} ${hidden || suppressed ? "is-hidden" : ""} ${holding ? "is-holding" : ""}`}
      aria-label={label}
      title={title}
      onPointerDown={beginHold}
      onPointerUp={endHold}
      onPointerLeave={endHold}
      onPointerCancel={endHold}
      onContextMenu={(event) => event.preventDefault()}
      onClick={() => {
        if (holdFired.current) {
          holdFired.current = false;
          return;
        }
        speakerRef.current?.toggle(getText());
      }}
    >
      <span className="tts-fab__icon-box">
        <svg className="tts-fab__icon tts-fab__icon--play" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M8.5 5.66a1.25 1.25 0 0 1 1.9-.1l8.1 5.34a1.25 1.25 0 0 1 0 2.2l-8.1 5.34a1.25 1.25 0 0 1-1.9-1.1V5.66Z" />
        </svg>
        <svg className="tts-fab__icon tts-fab__icon--pause" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <rect x="6.5" y="5" width="4" height="14" rx="1.5" />
          <rect x="13.5" y="5" width="4" height="14" rx="1.5" />
        </svg>
      </span>
    </button>,
    document.body,
  );
}
