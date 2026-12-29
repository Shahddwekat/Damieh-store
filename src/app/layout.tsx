import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

// Temporary font until the official Ping AR files arrive
const arabicFont = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
  variable: "--font-arabic",
});

export const metadata: Metadata = {
  title: "ضَمّة | Damieh",
  description: "إكسسوارات وحقائب وهدايا من ضَمّة",
};

// Runs before anything is drawn, so the homepage never flashes before the logo
// animation. It plays once per visit, and not for people who turned off motion.
const introScript = `
try {
  if (
    location.pathname === "/" &&
    !sessionStorage.getItem("damieh-intro") &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    sessionStorage.setItem("damieh-intro", "seen");
    document.documentElement.dataset.intro = "play";
  }
} catch {}
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${arabicFont.variable} motion-safe:scroll-smooth`}
      // Next.js needs this to open new pages at the top without sliding
      data-scroll-behavior="smooth"
      // The script below adds data-intro before React starts
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        {children}
      </body>
    </html>
  );
}
