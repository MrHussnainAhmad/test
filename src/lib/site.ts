export const SITE_NAME = "NSCT 2027 Study Studio";
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://nisaab360.app"
).replace(/\/+$/, "");

export const SITE_TITLE =
  "HEC NSCT 2027 Syllabus, Outlines & Study Checklist (BS CS)";

export const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: SITE_TITLE,
};

export const SITE_DESCRIPTION =
  "Free HEC NSCT 2027 BS Computer Science preparation: complete official HEC syllabus outlines for all 13 subjects, embedded official PDF, Part B prompt-writing rubric, and in-app revision videos.";

export const LOCAL_PDF_PATH = "/docs/hec-nsct-2027-syllabus.pdf";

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
  "HEC NSCT 2027 PDF",
  "NSCT Part B prompt writing",
  "NSCT computer science syllabus",
  "NSCT 2027 Study Studio",
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const NSCT_FAQS: FaqItem[] = [
  {
    question: "What is the HEC NSCT 2027 exam for BS Computer Science?",
    answer:
      "The HEC National Subject Competency Test (NSCT 2027) for BS Computer Science has two parts: Part A is a 2-hour MCQ exam (~50–70 MCQs) covering 10 Computing Core and 3 BS CS Domain Core subjects, and Part B is a 30-minute, 100-mark plain-text prompt-writing task.",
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
      "Part B is a 30-minute, plain-text prompt-writing task worth 100 marks (300–600 words) graded independently from Part A across five criteria (C1–C5): knowledge application & abstraction (20), problem identification & formulation (25), design & evaluation (25), tools, techniques & limitations (20), and prompt craft & verifiability (10).",
  },
  {
    question: "Is there negative marking or calculator use in NSCT 2027?",
    answer:
      "Per the official HEC NSCT 2027 specification, Part A has no negative marking and calculators are not allowed.",
  },
  {
    question:
      "Which programming languages and machine assumptions does NSCT 2027 use?",
    answer:
      "Questions use C/C++, Java, Python, and SQL. Standard 64-bit assumptions apply where unspecified (int = 4 B, double = 8 B, pointer = 8 B) and 1 MB = 10⁶ bytes.",
  },
  {
    question: "Where can I read or download the official HEC NSCT 2027 PDF?",
    answer:
      "You can read and download the complete 76-page official HEC NSCT 2027 Framework, Design and Specification PDF directly inside this site on the Syllabus PDF page (/syllabus-pdf), with quick-jump buttons to each subject's exact page.",
  },
  {
    question:
      "Are the subject outlines on NSCT 2027 Study Studio accurate to the official HEC PDF?",
    answer:
      "Yes. All 13 technical subjects, 252 technical topics, 10 Part B items, credit hours, prerequisites, CLOs, and verbatim syllabus outlines here are taken directly from the official HEC NSCT 2027 PDF without unofficial additions.",
  },
  {
    question:
      "Do I need to sign up, and does this site store personal information?",
    answer:
      "No. You can browse the landing page, all 13 subject outlines, the embedded official PDF, Part B rubric, FAQs, and revision videos freely without logging in. Sign-in is optional and temporary for your study progress only — just a chosen display name, username, and 4–8 digit PIN. No email, phone number, or personal information is collected or stored.",
  },
  {
    question:
      "Do I have to leave this site to watch topic revision videos?",
    answer:
      "No. Clicking Watch beside any topic opens an embedded privacy-enhanced YouTube player modal right inside the page so you can revise, mark the topic complete, and move to the next topic without leaving. A fallback link to YouTube is also included if an uploader disables embedding.",
  },
  {
    question: "How does the Study Race leaderboard protect my privacy?",
    answer:
      "The Study Race only shows your chosen display name and syllabus coverage percentages. Your login username and PIN are never returned by the leaderboard API or shown to other students.",
  },
];

// Alias kept for backwards clarity where imported
export const HOME_FAQS = NSCT_FAQS;
