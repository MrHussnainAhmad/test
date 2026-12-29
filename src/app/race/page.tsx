import type { Metadata } from "next";
import {
  getRaceLeaderboard,
  resolveAuthorizedSession,
} from "@/lib/db-service";
import { getSessionCookieState } from "@/lib/user-session";
import { RaceClient } from "@/components/RaceClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Study Race",
  robots: {
    index: false,
    follow: true,
  },
  alternates: {
    canonical: "/race",
  },
};

export default async function RacePage() {
  const session = await getSessionCookieState();
  const auth = await resolveAuthorizedSession(session);
  const initialEntries = auth ? await getRaceLeaderboard(auth.username) : [];

  return <RaceClient initialEntries={initialEntries} />;
}
