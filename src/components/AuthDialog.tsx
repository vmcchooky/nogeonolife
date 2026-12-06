"use client";

import { FormEvent, useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { GoogleMark } from "@/components/GoogleMark";
import type { Profile } from "@/lib/types";

type Props = {
  open: boolean;
  configured: boolean;
  onClose: () => void;
  onSuccess: (profile: Profile) => void;
};

export function AuthDialog({ open, configured, onClose, onSuccess }: Props) {
  const [registerMode, setRegisterMode] = useState(false);
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  async function google() {
    setError("");
    setGoogleBusy(true);
    try {
      const { signInWithGoogle } = await import("@/lib/supabase/client");
      await signInWithGoogle();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Chưa thể mở đăng nhập Google lúc này.");
      setGoogleBusy(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) { if (event.key === "Escape") onClose(); }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch(`/api/auth/${registerMode ? "register" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, displayName }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Chưa thể đăng nhập lúc này.");
      onSuccess(body.profile as Profile);
      onClose();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Kết nối chưa ổn định. Hãy thử lại.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-heading">
        <button className="dialog-close icon-button" type="button" onClick={onClose} aria-label="Đóng"><Icon name="close" size={18} /></button>
        <p className="eyebrow">HỒ SƠ NHÀ THÁM HIỂM</p>
        <h2 id="auth-heading">{registerMode ? "Bắt đầu hành trình" : "Chào mừng trở lại"}</h2>
        {!configured ? (
          <div className="config-notice">
            <b>Bản xem thử đang hoạt động</b>
          </div>
        ) : (
          <>
          <button className="auth-google" type="button" onClick={google} disabled={googleBusy}>
            <GoogleMark size={18} />
            {googleBusy ? "Đang mở Google…" : "Tiếp tục với Google"}
          </button>
          <p className="auth-divider"><span>hoặc bằng tên tài khoản</span></p>
          <form className="auth-form" onSubmit={submit}>
            {registerMode && <label>Tên hiển thị<input autoComplete="nickname" maxLength={32} value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="Ví dụ: Minh Anh" /></label>}
            <label>Tên tài khoản<input autoComplete="username" required minLength={3} maxLength={20} pattern="[A-Za-z0-9_]{3,20}" value={username} onChange={(event) => setUsername(event.target.value)} placeholder="3–20 ký tự, chữ không dấu hoặc _" /></label>
            <label>Mật khẩu<span className="password-field"><input autoComplete={registerMode ? "new-password" : "current-password"} required minLength={8} maxLength={72} type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Ít nhất 8 ký tự" /><button type="button" aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <Icon name="eye-off" size={17} /> : <Icon name="eye" size={17} />}</button></span></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button--primary button--full" disabled={busy} type="submit">{busy ? "Đang kết nối…" : registerMode ? "Tạo tài khoản" : "Đăng nhập"}<Icon name="arrow-right" size={17} /></button>
            <p className="auth-switch">{registerMode ? "Đã có tài khoản?" : "Chưa có tài khoản?"} <button type="button" onClick={() => { setRegisterMode((value) => !value); setError(""); }}>{registerMode ? "Đăng nhập" : "Tạo tài khoản"}</button></p>
          </form>
          </>
        )}
      </section>
    </div>
  );
}

