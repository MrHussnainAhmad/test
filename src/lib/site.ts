export const SITE_NAME = "Nisaab360";
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://nisaab360.app"
).replace(/\/+$/, "");

export const SITE_TITLE =
  "Nisaab360 — HEC NSCT 2027 Syllabus, Outlines & Study Checklist (BS CS)";

export const SITE_DESCRIPTION =
  "Free HEC NSCT 2027 BS Computer Science preparation on Nisaab360: complete official HEC syllabus outlines for all 13 subjects, 262 topics, Part B prompt-writing rubric, and short YouTube revision videos.";

export const OFFICIAL_HEC_PDF_URL =
  "https://www.hec.gov.pk/english/HECAnnouncements/Documents/NSCT/NSCT%202027%20-%20%20Framework%2C%20Design%20and%20Specification.pdf";

export const SITE_KEYWORDS = [
  "NSCT",
  "HEC NSCT",
  "HEC NSCT 2027",
  "HEC NSCT test",
  "NSCT syllabus",
  "NSCT BS CS",
  "National Subject Competency Test",
  "HEC NSCT subjects",
  "NSCT Part B prompt writing",
  "NSCT computer science syllabus",
  "Nisaab360",
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const HOME_FAQS: FaqItem[] = [
  {
    question: "What is the HEC NSCT 2027 exam for BS Computer Science?",
    answer:
      "The HEC National Subject Competency Test (NSCT 2027) for BS Computer Science has two parts: Part A is a 2-hour MCQ exam (~50–70 MCQs, no negative marking, no calculators) covering 10 Computing Core and 3 BS CS Domain Core subjects, and Part B is a 30-minute, 100-mark prompt-writing task.",
  },
  {
    question:
      "What subjects and weightages are included in HEC NSCT 2027 Part A?",
    answer:
      "Section I (Computing Core, 75% of Part A, 7.5% each) covers Programming Fundamentals, Object Oriented Programming, Database Systems, Data Structures, Information Security, Artificial Intelligence, Computer Networks, Software Engineering, Operating Systems, and Analysis of Algorithms. Section II (BS CS Domain Core, 25% of Part A, 8.33% each) covers Theory of Automata & Formal Languages, Computer Architecture, and Parallel and Distributed Computing.",
  },
  {
    question: "What is Part B (Prompt-Writing Task) in HEC NSCT 2027?",
    answer:
      "Part B is a 30-minute, plain-text prompt-writing task worth 100 marks (300–600 words) graded separately from Part A across five criteria (C1–C5): knowledge application & abstraction (20), problem identification & formulation (25), design & evaluation (25), tools, techniques & limitations (20), and prompt craft & verifiability (10).",
  },
  {
    question:
      "Are the subject outlines on Nisaab360 from the official HEC NSCT 2027 PDF?",
    answer:
      "Yes. All 13 technical subjects, 252 technical topics, 10 Part B items, credit hours, CLOs, and verbatim syllabus outlines on Nisaab360 are taken directly from the official HEC NSCT 2027 Framework, Design and Specification PDF without unofficial additions.",
  },
  {
    question:
      "Do I need to sign up, and does Nisaab360 store personal information?",
    answer:
      "No. You can browse every subject outline, topic checklist, Part B rubric, and revision video freely without logging in. Sign-in is optional and temporary for your study progress only — just a chosen display name, username, and 4–8 digit PIN. No email, phone number, or personal information is collected or stored.",
  },
  {
    question: "How do I use Nisaab360 to prepare for NSCT MCQs?",
    answer:
      "Open any subject from the overview, read its official HEC outline and CLOs, watch the short verified YouTube revision video beside each topic (or click the related YT search keywords for alternative explanations), and optionally create a temporary study profile to check off completed topics and save short reminders.",
  },
];
