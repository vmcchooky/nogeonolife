"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LessonSpeaker, type SpeechState } from "@/lib/speech";

/* Nút tròn phát/dừng đọc bài học, ghim góc phải dưới (trên menu mobile).
   Mẫu nút đặc + chuyển icon play/pause do Chooky chọn, màu theo hệ Holst. */
export function SpeechFab({
  lessonId,
  getText,
}: {
  lessonId: number;
  getText: () => string;
}) {
  const speakerRef = useRef<LessonSpeaker | null>(null);
  const [state, setState] = useState<SpeechState>("idle");
  const [hidden, setHidden] = useState(false);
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

  if (!supported) return null;

  const playing = state === "playing";
  const label = playing ? "Tạm dừng đọc" : state === "paused" ? "Nghe tiếp" : "Nghe đọc bài học";

  /* Portal ra body: .page có animation transform nên position: fixed
     bên trong nó sẽ neo theo khung trang thay vì màn hình. */
  return createPortal(
    <button
      type="button"
      className={`tts-fab ${playing ? "is-playing" : ""} ${state === "paused" ? "is-active" : ""} ${hidden ? "is-hidden" : ""}`}
      aria-label={label}
      title={label}
      onClick={() => speakerRef.current?.toggle(getText())}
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
