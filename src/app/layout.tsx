import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Be_Vietnam_Pro, Newsreader } from "next/font/google";
/* Styles are split by layer; import order IS the cascade order — tokens
   first (all colour decisions live there), responsive overrides last. */
import "./styles/tokens.css";
import "./styles/shell.css";
import "./styles/atlas-home.css";
import "./styles/study.css";
import "./styles/responsive.css";

const bodyFont = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const displayFont = Newsreader({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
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
    <html lang="vi" className={`${bodyFont.variable} ${displayFont.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        {children}
      </body>
    </html>
  );
}
