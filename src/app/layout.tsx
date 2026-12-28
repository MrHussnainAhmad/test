import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { getInitialDashboardData } from "@/lib/db-service";
import { getSessionCookieState } from "@/lib/user-session";
import { StudyProgressProvider } from "@/components/StudyProgressProvider";
import { AppShell } from "@/components/AppShell";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NSCT 2027 Study Studio — BS Computer Science",
  description:
    "Personal HEC NSCT 2027 preparation studio with official syllabus checklist, persistent MongoDB progress tracking, and verified short YouTube revision videos.",
};

export const dynamic = "force-dynamic";

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("nsct-theme");var d=t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(d){document.documentElement.classList.add("dark");}else{document.documentElement.classList.remove("dark");}}catch(e){}})();`;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSessionCookieState();
  const initialData = await getInitialDashboardData(session);

  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="font-sans antialiased">
        <StudyProgressProvider
          initialUser={initialData.user}
          initialProgress={initialData.progress}
          initialNeedsPinSetup={initialData.needsPinSetup}
          dbConfigured={initialData.dbConfigured}
          dbError={initialData.dbError}
        >
          <AppShell>{children}</AppShell>
        </StudyProgressProvider>
      </body>
    </html>
  );
}
