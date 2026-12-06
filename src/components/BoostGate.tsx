import { useEffect, useRef } from "react";
import LogoMark from "@/components/LogoMark";
import { GoogleMark } from "@/components/GoogleMark";
import { Icon } from "@/components/Icon";

type Props = {
  googleBusy: boolean;
  error: string;
  onGoogle: () => void;
  onUsername: () => void;
  onGuest: () => void;
};

const EASE_GLIDE = "cubic-bezier(0.22, 1, 0.36, 1)";
const EASE_SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";

/* The boost screen: what a fresh visit meets when the cloud layer is on
   but no session is alive. A soft gate — signing in syncs the journey,
   trying first without an account stays one tap away.
   The compass is playable (design Chooky commissioned 06/12): the needle
   idles with a faint magnetic sway, leans toward a touch, follows a drag,
   spins once on a tap and springs home on release. All motion runs on
   refs and inline styles so a drag never re-renders the gate. */
export function BoostGate({ googleBusy, error, onGoogle, onUsername, onGuest }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const needleRef = useRef<SVGGElement | null>(null);
  const angleRef = useRef(0);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const idleTimerRef = useRef<number | null>(null);
  const reducedRef = useRef(false);

  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    needleRef.current = stageRef.current?.querySelector<SVGGElement>(".logomark-needle") ?? null;
    return () => {
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
    };
  }, []);

  function setNeedle(angle: number, durationMs: number, easing: string) {
    const needle = needleRef.current;
    if (!needle) return;
    angleRef.current = angle;
    needle.style.transition = durationMs > 0 ? `transform ${durationMs}ms ${easing}` : "none";
    needle.style.transform = `rotate(${angle}deg)`;
  }

  function scheduleReturnToIdle() {
    if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => {
      const needle = needleRef.current;
      if (!needle) return;
      /* The needle always settles on a whole turn first, so resetting to
         0deg and handing control back to the idle sway is seamless. */
      needle.style.transition = "none";
      angleRef.current = 0;
      needle.style.transform = "rotate(0deg)";
      stageRef.current?.classList.remove("is-controlled");
    }, 900);
  }

  function spinOnce() {
    const target = Math.round(angleRef.current / 360) * 360 + 360;
    setNeedle(target, 820, EASE_SPRING);
    scheduleReturnToIdle();
  }

  function targetAngle(clientX: number, clientY: number) {
    const stage = stageRef.current;
    if (!stage) return angleRef.current;
    const rect = stage.getBoundingClientRect();
    const raw = Math.atan2(clientY - (rect.top + rect.height / 2), clientX - (rect.left + rect.width / 2)) * (180 / Math.PI) + 45;
    const delta = ((raw - angleRef.current + 540) % 360) - 180;
    return angleRef.current + delta;
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (reducedRef.current) return;
    if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
    draggingRef.current = true;
    movedRef.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.classList.add("is-controlled", "is-interacting");
    setNeedle(targetAngle(event.clientX, event.clientY), 160, EASE_GLIDE);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    movedRef.current = true;
    setNeedle(targetAngle(event.clientX, event.clientY), 70, EASE_GLIDE);
  }

  function handlePointerEnd(event: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    event.currentTarget.classList.remove("is-interacting");
    if (!movedRef.current) {
      spinOnce();
    } else {
      setNeedle(Math.round(angleRef.current / 360) * 360, 750, EASE_SPRING);
      scheduleReturnToIdle();
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (reducedRef.current) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
    stageRef.current?.classList.add("is-controlled");
    spinOnce();
  }

  return (
    <main className="boost">
      <div className="boost__inner">
        <div
          ref={stageRef}
          className="boost__compass"
          role="button"
          tabIndex={0}
          aria-label="La bàn Nogeonolife — chạm hoặc kéo để xoay kim"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onKeyDown={handleKeyDown}
        >
          <span className="boost__ring" aria-hidden="true" />
          <LogoMark variant="dark" size={96} />
        </div>
        <p className="boost__word">Nogeonolife</p>
        <h1>Ôn Địa lí 11 bằng<br />một chuyến đi qua thế giới.</h1>
        <div className="boost__actions">
          <button className="boost__google" type="button" onClick={onGoogle} disabled={googleBusy}>
            <GoogleMark size={19} />
            {googleBusy ? "Đang mở Google…" : "Tiếp tục với Google"}
          </button>
          <button className="button button--ghost-light button--full" type="button" onClick={onUsername}>
            <Icon name="lock" size={16} /> Đăng nhập bằng tên tài khoản
          </button>
          {error && <p className="form-error boost__error" role="alert">{error}</p>}
          <button className="boost__guest" type="button" onClick={onGuest}>
            Dùng thử không cần tài khoản <Icon name="arrow-right" size={15} />
          </button>
        </div>
      </div>
    </main>
  );
}
