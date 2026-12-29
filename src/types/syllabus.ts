export type SectionId = "section-1" | "section-2" | "part-b";

export interface TopicItem {
  topicId: string;
  subjectSlug: string;
  section: SectionId;
  groupTitle: string;
  groupOrder: number;
  order: number;
  title: string;
  mcqFocus: string;
}

export interface TopicGroup {
  groupTitle: string;
  groupOrder: number;
  topics: TopicItem[];
}

export interface SubjectDefinition {
  slug: string;
  order: number;
  name: string;
  shortName: string;
  section: SectionId;
  creditHours: string;
  prerequisites: string;
  /** Weight within its section (e.g., 10 for Section I courses, 33.33 for Section II CS courses) */
  sectionWeightPct: number;
  /** Official weight within Part A total score (7.5 for Section I courses, 8.33 for Section II CS courses) */
  partAWeightPct: number;
  /** Human-readable official weightage label */
  weightLabel: string;
  pdfPage: number;
  sourceNote?: string;
  officialOutline: string;
  clos: string[];
  groups: TopicGroup[];
}

export interface VideoRecord {
  topicId: string;
  status: "verified" | "missing";
  title: string | null;
  url: string | null;
  videoId: string | null;
  channel: string | null;
  duration: string | null;
  durationSeconds: number | null;
  topicExplained: string;
  description: string | null;
  verifiedAt: string | null;
}

export interface VideoSummary {
  topicId: string;
  status: "verified" | "missing";
  videoId: string | null;
  url: string | null;
  title: string | null;
  channel: string | null;
  duration: string | null;
}

export interface ProgressEntry {
  completed: boolean;
  note: string;
  updatedAt: string | null;
}

export interface UserProfile {
  username: string;
  name: string;
}

export interface RaceEntry {
  rank: number;
  name: string;
  isYou: boolean;
  completedTopics: number;
  totalTopics: number;
  overallPct: number;
  section1Pct: number;
  section2Pct: number;
  partBCompleted: number;
  partBTotal: number;
  partBPct: number;
}

export type ProgressMap = Record<string, ProgressEntry>;

export interface DashboardInitialData {
  user: UserProfile | null;
  progress: ProgressMap;
  needsPinSetup: boolean;
  dbConfigured: boolean;
  dbError: string | null;
}
