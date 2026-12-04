import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SN_Pro } from "next/font/google";
/* Styles are split by layer; import order IS the cascade order — tokens
   first (all colour decisions live there), responsive overrides last. */
import "./styles/tokens.css";
import "./styles/shell.css";
import "./styles/atlas-home.css";
import "./styles/study.css";
import "./styles/responsive.css";

/* One family everywhere: SN Pro (Supernotes, OFL) — a rounded humanist
   sans with a dedicated Vietnamese subset. --sans and --serif in
   tokens.css both resolve to it, so headings and body share one voice. */
const appFont = SN_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-sn",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NOGEONOLIFE — Hành trình Địa lí 11",
  description:
    "Học Địa lí 11 như một nhà thám hiểm: 21 bài học, 8 vùng đất, 6 thành tựu và một bản đồ do chính bạn mở ra.",
  applicationName: "NOGEONOLIFE",
};

export const viewport: Viewport = {
  themeColor: "#0F3A2E",
};

/* Runs before the app paints: applies the saved theme (or the system
   preference on first visit) so there is no light flash at night. */
const themeInit = `(function(){try{var t=localStorage.getItem("ngnl-theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.dataset.theme="dark";}}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="vi" className={appFont.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        {children}
      </body>
    </html>
  );
}
