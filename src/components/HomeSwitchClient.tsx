"use client";

import React from "react";
import { useStudyProgress } from "@/components/StudyProgressProvider";
import {
  DashboardClient,
  type DashboardVideoInfo,
} from "@/components/DashboardClient";
import { LandingClient } from "@/components/LandingClient";

interface HomeSwitchClientProps {
  videoLinks: Record<string, DashboardVideoInfo>;
}

export function HomeSwitchClient({ videoLinks }: HomeSwitchClientProps) {
  const { user } = useStudyProgress();
  if (!user) {
    return <LandingClient />;
  }
  return <DashboardClient videoLinks={videoLinks} />;
}
