import { getRaceLeaderboard } from "@/lib/db-service";
import { getSessionUsername } from "@/lib/user-session";
import { RaceClient } from "@/components/RaceClient";

export const dynamic = "force-dynamic";

export default async function RacePage() {
  const username = await getSessionUsername();
  const initialEntries = username ? await getRaceLeaderboard(username) : [];

  return <RaceClient initialEntries={initialEntries} />;
}
