/* Google's "G" in its own brand colours — the one multicolour mark in
   the app, used only on the Google sign-in buttons. */
export function GoogleMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5a5.6 5.6 0 0 1-2.4 3.1v2.5h3.9c2.3-2.1 3.5-5.2 3.5-8.9z" />
      <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-2.5c-1 .7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.3v2.6A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.4 14.9A7.2 7.2 0 0 1 5 12c0-1 .2-2 .4-2.9V6.5H1.3a12 12 0 0 0 0 11l4.1-2.6z" />
      <path fill="#EA4335" d="M12 4.2c1.8 0 3 .8 3.7 1.4l3.3-3.2A11.9 11.9 0 0 0 12 0 12 12 0 0 0 1.3 6.5l4.1 2.6C6.3 6.3 8.9 4.2 12 4.2z" />
    </svg>
  );
}
