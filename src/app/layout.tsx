import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Fraunces, SN_Pro } from "next/font/google";
/* Styles are split by layer; import order IS the cascade order — tokens
   first (all colour decisions live there), responsive overrides last. */
import "./styles/tokens.css";
import "./styles/shell.css";
import "./styles/atlas-home.css";
import "./styles/study.css";
import "./styles/responsive.css";

/* Two voices: SN Pro (Supernotes, OFL) carries body/UI text — a rounded
   humanist sans with a dedicated Vietnamese subset — while Fraunces
   (OFL) takes the big display headings via --serif in tokens.css. */
const appFont = SN_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-sn",
  display: "swap",
});

const displayFont = Fraunces({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NOGEONOLIFE — Hành trình Địa lí 11",
  description:
    "Học Địa lí 11 như một nhà thám hiểm: 21 bài học, 8 chặng, 6 thành tựu và một bản đồ do chính bạn mở ra.",
  applicationName: "NOGEONOLIFE",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Khóa phóng trang của trình duyệt: bản đồ có thu phóng riêng bằng cử
  // chỉ, nếu để trình duyệt tự phóng khi hai ngón tay chạm lệch ra ngoài
  // khung bản đồ thì cả UI thu nhỏ, lệch trái và menu mất đồng bộ.
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EDF1FB" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0D14" },
  ],
};

/* Runs before the app paints: applies the saved theme (or the system
   preference on first visit) so there is no light flash at night. */
const themeInit = `(function(){try{var t=localStorage.getItem("ngnl-theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.dataset.theme="dark";}}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="vi" className={`${appFont.variable} ${displayFont.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        {children}
      </body>
    </html>
  );
}
