import type { TopicItem } from "@/types/syllabus";

const SUBJECT_CONTEXT_TAGS: Record<string, string> = {
  "programming-fundamentals": "programming",
  "object-oriented-programming": "OOP",
  "database-systems": "DBMS",
  "data-structures": "data structures",
  "information-security": "information security",
  "artificial-intelligence": "AI",
  "computer-networks": "computer networks",
  "software-engineering": "software engineering",
  "operating-systems": "operating system",
  "analysis-of-algorithms": "algorithms",
  "theory-of-automata": "automata theory",
  "computer-architecture": "computer architecture",
  "parallel-distributed-computing": "parallel computing",
  "part-b-prompt-writing": "prompt engineering",
};

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "brief",
  "by",
  "for",
  "from",
  "in",
  "into",
  "is",
  "its",
  "of",
  "on",
  "or",
  "the",
  "their",
  "to",
  "using",
  "with",
]);

function cleanWhitespace(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function stripEdgeStopWords(text: string): string {
  const words = cleanWhitespace(text).split(" ").filter(Boolean);
  while (
    words.length > 1 &&
    STOP_WORDS.has(words[words.length - 1].toLowerCase())
  ) {
    words.pop();
  }
  while (words.length > 1 && STOP_WORDS.has(words[0].toLowerCase())) {
    words.shift();
  }
  return words.join(" ");
}

function truncateAtWord(text: string, maxLen: number): string {
  const cleaned = cleanWhitespace(text);
  let out = cleaned;
  if (out.length > maxLen) {
    const sliced = out.slice(0, maxLen);
    const lastSpace = sliced.lastIndexOf(" ");
    out = lastSpace >= 12 ? sliced.slice(0, lastSpace) : sliced;
  }
  out = out.replace(/[,:;.\-–—/]+$/, "").trim();
  return stripEdgeStopWords(out);
}

function hasTag(phrase: string, tag: string): boolean {
  const lower = phrase.toLowerCase();
  const tagLower = tag.toLowerCase();
  if (lower.includes(tagLower)) return true;
  const tagWords = tagLower.split(" ").filter((w) => w.length > 2);
  return tagWords.length > 0 && tagWords.every((w) => lower.includes(w));
}

function ensureSubjectTag(phrase: string, tag: string, maxLen = 55): string {
  const base = stripEdgeStopWords(phrase);
  if (hasTag(base, tag)) {
    return truncateAtWord(base, maxLen);
  }
  const budget = Math.max(12, maxLen - tag.length - 1);
  return truncateAtWord(`${truncateAtWord(base, budget)} ${tag}`, maxLen);
}

function extractCoreTitle(title: string): string {
  let core = cleanWhitespace(title)
    .replace(/\([^)]*\)/g, " ")
    .replace(/^introduction to\s+/i, "")
    .replace(/^overview of\s+/i, "")
    .replace(/^brief review of\s+/i, "")
    .replace(/^basic\s+/i, "")
    .replace(/^role of\s+/i, "")
    .replace(/\bversus\b/gi, "vs");
  core = cleanWhitespace(core).replace(/[,:;.\-]+$/, "");
  return stripEdgeStopWords(core || cleanWhitespace(title));
}

function extractFocusKeyTerms(mcqFocus: string): string[] {
  const cleaned = mcqFocus
    .replace(/\([^)]*\)/g, " ")
    .replace(/\b(?:e\.g\.|i\.e\.|etc\.?)\b/gi, " ")
    .replace(/\bversus\b/gi, "vs");

  // Drop label prefixes like "Steps: ..." or "64-bit assumptions: ..."
  const segments = cleaned.split(/[;.]/);
  const rawParts: string[] = [];
  for (const seg of segments) {
    const afterColon = seg.includes(":") ? seg.slice(seg.indexOf(":") + 1) : seg;
    for (const part of afterColon.split(",")) {
      rawParts.push(cleanWhitespace(part));
    }
  }

  const picked: string[] = [];
  const seen = new Set<string>();
  for (const part of rawParts) {
    if (!part || part.length < 4) continue;
    // Skip formula/byte-size/numeric fragments that make noisy YT searches
    if (/[=<>+\[\]{}*\\]/.test(part) || /\b\d+[BbKkMmGg]\b/.test(part)) continue;
    if (/^\d/.test(part)) continue;
    const words = part.split(" ").filter(Boolean);
    if (words.length === 0 || words.length > 4) continue;
    const meaningful = words.filter(
      (w) => !STOP_WORDS.has(w.toLowerCase()) && w.length >= 2
    );
    if (meaningful.length === 0) continue;
    const term = stripEdgeStopWords(words.join(" "));
    const key = term.toLowerCase();
    if (term.length < 4 || seen.has(key)) continue;
    seen.add(key);
    picked.push(term);
    if (picked.length >= 4) break;
  }
  return picked;
}

function normalizeKey(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function getTopicSearchKeywords(topic: TopicItem): string[] {
  const tag = SUBJECT_CONTEXT_TAGS[topic.subjectSlug] ?? "computer science";
  const core = extractCoreTitle(topic.title);
  const coreLower = normalizeKey(core);
  const focusTerms = extractFocusKeyTerms(topic.mcqFocus).filter(
    (term) => !coreLower.includes(normalizeKey(term))
  );

  const candidates: string[] = [];

  // 1. Direct topic + subject tutorial query
  candidates.push(ensureSubjectTag(core, tag, 55));

  // 2. Most distinctive sub-concept from mcqFocus (or "explained" fallback)
  if (focusTerms.length > 0 && focusTerms[0].split(" ").length >= 2) {
    candidates.push(ensureSubjectTag(focusTerms[0], tag, 55));
  } else {
    candidates.push(`${ensureSubjectTag(core, tag, 45)} explained`);
  }

  // 3. Revision / MCQ query (or second multi-word focus term)
  if (focusTerms.length >= 2 && focusTerms[1].split(" ").length >= 2) {
    candidates.push(ensureSubjectTag(focusTerms[1], tag, 55));
  } else {
    candidates.push(`${ensureSubjectTag(core, tag, 51)} MCQ`);
  }

  // Clean fallbacks to guarantee 3 unique queries in [18, 55]
  const fallbacks = [
    `${ensureSubjectTag(core, tag, 46)} tutorial`,
    truncateAtWord(`${truncateAtWord(core, 34)} quick revision`, 55),
    `${ensureSubjectTag(core, tag, 49)} MCQs`,
    `${ensureSubjectTag(topic.groupTitle, tag, 47)} lecture`,
  ];

  const seen = new Set<string>();
  const result: string[] = [];

  for (const raw of [...candidates, ...fallbacks]) {
    let kw = truncateAtWord(raw, 55);
    if (kw.length < 18) {
      kw = truncateAtWord(`${kw} tutorial`, 55);
    }
    if (kw.length < 18) {
      kw = truncateAtWord(`${kw} explained`, 55);
    }
    const key = normalizeKey(kw);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(kw);
    if (result.length === 3) break;
  }

  return result;
}
