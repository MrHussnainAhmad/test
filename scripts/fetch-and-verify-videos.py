#!/usr/bin/env python3
"""
Fetch and strictly verify short, relevant educational YouTube revision videos
for every topic in scripts/topics-export.json.

Never fabricates IDs, URLs, titles, channels, or durations.
Every selected video MUST:
  1. Come from a live YouTube search result (ytInitialData)
  2. Be unique across the entire syllabus (no duplicate videoIds)
  3. Have a valid duration between 90s and 2100s (strongly prefers 5–12 min)
  4. Have meaningful keyword overlap with the topic
  5. Return HTTP 200 from https://www.youtube.com/oembed with verified title & author_name
"""

from __future__ import annotations

import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
TOPICS_PATH = ROOT / "scripts" / "topics-export.json"
OUT_PATH = ROOT / "src" / "data" / "videos.json"

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "en-US,en;q=0.9",
}

TRUSTED_CHANNELS = {
    "neso academy": 38,
    "gate smashers": 36,
    "abdul bari": 40,
    "jenny's lectures cs it": 34,
    "knowledgegate by sanchit sir": 30,
    "knowledge gate": 26,
    "computerphile": 30,
    "bytebytego": 34,
    "ben eater": 34,
    "powercert animated videos": 32,
    "practical networking": 34,
    "fireship": 28,
    "caleb curry": 24,
    "the cherno": 28,
    "williamfiset": 34,
    "neetcode": 32,
    "statquest with josh starmer": 32,
    "3blue1brown": 34,
    "crashcourse": 26,
    "geeksforgeeks": 22,
    "easy engineering classes": 20,
    "education 4u": 22,
    "sudhakar atchala": 20,
    "ibm technology": 32,
    "professor messer": 30,
    "codewithharry": 20,
    "bro code": 22,
    "hussein nasser": 28,
    "mit opencourseware": 24,
    "cs50": 26,
    "mycodeschool": 34,
    "reducible": 30,
    "spanning tree": 32,
    "core dumped": 34,
    "low level": 26,
    "jacob sorber": 30,
    "branch education": 30,
    "networkchuck": 22,
    "sunny classroom": 26,
    "certbros": 24,
    "tutorials point": 16,
    "tutorialspoint": 16,
    "jenny's lectures": 30,
    "telusko": 22,
    "edureka!": 16,
    "simplilearn": 14,
    "tech with tim": 20,
    "kunal kushwaha": 22,
    "striver": 24,
    "take u forward": 26,
    "freecodecamp.org": 14,
    "programming with mosh": 20,
    "web dev simplified": 24,
    "the organic chemistry tutor": 24,
    "khan academy": 22,
    "onur mutu": 16,
    "onur mutlu lectures": 16,
    "david black-schaffer": 28,
    "intermation": 24,
    "high performance computing": 24,
    "deep learning": 18,
    "sentdex": 20,
    "ai coffee break with letitia": 24,
    "deeplearningai": 26,
    "anthropic": 26,
    "openai": 24,
    "google cloud tech": 22,
    "aws": 18,
    "sudeshna sarkar": 18,
    "the primeagen": 18,
    "continuous delivery": 26,
    "arjan codes": 24,
    "arjancodes": 24,
    "christopher okhravi": 26,
    "refactoring guru": 26,
    "codeaesthetic": 24,
    "alex xu": 26,
    "jordan has no life": 24,
    "gourav sen": 24,
    "gaurav sen": 24,
    "system design fight club": 22,
    "chaitanya": 18,
    "5 minutes engineering": 22,
    "last moment tuitions": 20,
    "education4u": 22,
    "easyalgo": 20,
    "sambol": 32,
    "michael sambol": 34,
    "sebastian lague": 22,
    "matt battis": 20,
    "jorge": 10,
    "all things explained": 18,
    "cybernews": 16,
    "simply cyber": 20,
    "john hammond": 22,
    "security simplified": 20,
    "intigriti": 16,
    "liveoverflow": 20,
    "david bombal": 20,
    "network direction": 24,
    "jeremy's it lab": 26,
    "keith barker": 22,
    "socratica": 26,
    "derek banas": 20,
    "cherno": 26,
    "cppnuts": 24,
    "cherno": 26,
    "learncpp": 20,
    "mosh": 18,
    "brocode": 20,
    "engineering clinic": 18,
    "varun singla": 26,
    "gate cs": 22,
    "amit khurana": 22,
    "sudheer": 16,
    "ravindrababu ravula": 24,
    "well academy": 18,
    "eng-ed": 16,
    "the math sorcerer": 16,
    "sudhakar": 16,
}

STOPWORDS = {
    "a", "an", "the", "of", "in", "on", "to", "for", "and", "or", "with", "by",
    "from", "as", "at", "vs", "versus", "its", "their", "brief", "review",
    "introduction", "intro", "basic", "basics", "concepts", "concept", "overview",
    "various", "types", "using", "approach", "techniques", "technique", "role",
    "nature", "principles", "principle", "implementation", "implementations",
    "operations", "model", "models", "process", "system", "systems", "analysis",
    "explained", "tutorial", "min", "marks", "part", "official", "task", "drill",
    "timed", "cross", "cutting", "section", "ga1", "ga2", "ga3", "ga4", "ga5",
    "c1", "c2", "c3", "c4", "c5", "self", "audit",
}

BAD_TITLE_TERMS = {
    "full course", "complete course", "one shot", "oneshot", "bootcamp",
    "marathon", "playlist", "live stream", "livestream", "podcast",
    "unboxing", "vlog", "reaction", "trailer", "promo", "course preview",
    "syllabus", "roadmap", "salary", "jobs", "interview questions only",
    "top 100", "top 50", "10 hours", "8 hours", "6 hours", "5 hours", "4 hours",
    "3 hours", "2 hours", "hours full", "shorts", "#shorts",
}

# Custom high-precision query overrides for tricky or Part B topics
CUSTOM_QUERIES: dict[str, list[str]] = {
    "pf-stack-rolling": [
        "call stack activation record recursion explained C++",
        "stack frame push pop function call memory",
    ],
    "pf-lists-memory": [
        "array memory organization address calculation data structures",
        "how arrays work in memory contiguous C++",
    ],
    "pf-multidim-lists": [
        "row major and column major order 2D array",
        "2d array memory layout explained",
    ],
    "pf-file-io": [
        "file handling I/O C++ text binary explained",
        "file input output operations programming tutorial",
    ],
    "oop-ood-intro": [
        "object oriented programming vs procedural programming explained",
        "advantages of OOP paradigm computer science",
    ],
    "oop-const-functions": [
        "const member functions in C++ explained",
        "const vs non const functions C++",
    ],
    "oop-class-relationships": [
        "association aggregation composition inheritance OOP UML",
        "class relationships OOP explained",
    ],
    "oop-object-streams": [
        "Java object streams ObjectOutputStream ObjectInputStream",
        "object streams serialization OOP explained",
    ],
    "oop-serialization": [
        "serialization and deserialization OOP explained",
        "object serialization Java C++ tutorial",
    ],
    "db-relational-model": [
        "relational data model attributes tuples domains DBMS Neso Academy",
        "relational model DBMS Gate Smashers",
    ],
    "db-relational-algebra": [
        "relational algebra selection projection cartesian product DBMS",
        "relational algebra operators Neso Academy Gate Smashers",
    ],
    "db-er-model": [
        "ER model entity attributes relationship DBMS Neso Academy",
        "entity relationship model DBMS Gate Smashers",
    ],
    "db-sql-joins-subqueries": [
        "SQL joins and subqueries explained",
        "SQL inner left right join subquery tutorial",
    ],
    "db-sql-grouping-aggregation": [
        "SQL GROUP BY HAVING aggregate functions explained",
        "SQL grouping aggregation WHERE vs HAVING",
    ],
    "ds-sorted-linked-list": [
        "sorted linked list insertion deletion data structures",
        "insert node in sorted linked list explained",
    ],
    "ds-linear-search": [
        "linear search algorithm time complexity explained",
        "sequential search unsorted array data structures",
    ],
    "ds-elementary-sorts": [
        "bubble selection insertion sort comparison time complexity",
        "elementary sorting algorithms explained",
    ],
    "ds-merge-quick-sort": [
        "merge sort vs quick sort time space complexity",
        "merge sort quick sort comparison explained",
    ],
    "ds-heap-shell-sort": [
        "heap sort and shell sort explained",
        "shell sort algorithm explained",
    ],
    "ds-radix-bucket-sort": [
        "radix sort and bucket sort explained",
        "non comparison sorting radix bucket sort",
    ],
    "ds-mway-trees": [
        "M way search tree B tree DBMS data structures",
        "multiway search tree m-way tree explained",
    ],
    "ds-memory-gc": [
        "garbage collection mark and sweep reference counting explained",
        "memory management and garbage collection computer science",
    ],
    "is-foundations": [
        "CIA triad information security fundamentals explained",
        "information security basics CIA triad",
    ],
    "is-design-principles": [
        "information security design principles least privilege defense in depth",
        "Saltzer Schroeder security design principles",
    ],
    "is-mechanisms": [
        "security mechanisms X.800 cryptography access control",
        "information security mechanisms prevention detection recovery",
    ],
    "is-cybercrime-law-ethics": [
        "cybercrime laws and ethics information security",
        "computer ethics cybercrime types explained",
    ],
    "ai-case-studies": [
        "ELIZA General Problem Solver STUDENT MACSYMA AI history",
        "early AI programs ELIZA GPS SHRDLU",
    ],
    "ai-learning-examples": [
        "machine learning supervised unsupervised reinforcement learning explained",
        "AI learning from examples decision tree overfitting",
    ],
    "ai-python-for-ai": [
        "Python data structures lists dicts sets comprehensions tutorial",
        "Python fundamentals for AI explained",
    ],
    "cn-latest-trends": [
        "software defined networking SDN QUIC HTTP3 explained",
        "modern computer networking trends SDN 5G QUIC",
    ],
    "se-nature-overview": [
        "nature of software software engineering overview",
        "characteristics of software software engineering",
    ],
    "se-professional-practice": [
        "software engineering ethics professional practice",
        "ACM IEEE software engineering code of ethics",
    ],
    "se-context-interaction": [
        "UML use case and sequence diagram software engineering",
        "context models and interaction models software engineering",
    ],
    "se-structural-behavioral": [
        "UML class diagram activity state diagram explained",
        "structural vs behavioral UML diagrams",
    ],
    "se-mde": [
        "model driven engineering MDE software engineering",
        "model driven architecture CIM PIM PSM explained",
    ],
    "se-design-implementation": [
        "SOLID principles software design explained",
        "cohesion and coupling software design",
    ],
    "os-thread-mp-scheduling": [
        "multiprocessor scheduling thread scheduling operating systems",
        "SMP processor affinity load balancing OS",
    ],
    "os-memory-swapping": [
        "memory management swapping logical physical address OS",
        "swapping fragmentation compaction operating system",
    ],
    "aoa-intro-role": [
        "what is algorithm analysis why algorithms matter",
        "role of algorithms in computing CLRS",
    ],
    "aoa-input-analysis": [
        "best worst average case time complexity analysis",
        "algorithm analysis best expected worst case",
    ],
    "aoa-sorting-loop-invariants": [
        "loop invariant correctness proof insertion sort",
        "loop invariant algorithm analysis explained",
    ],
    "aoa-sparse-graphs": [
        "sparse vs dense graph adjacency list matrix",
        "sparse graphs algorithms explained",
    ],
    "aoa-complexity-classes": [
        "P NP NP-hard NP-complete explained",
        "complexity classes P vs NP computer science",
    ],
    "toaf-language-preliminaries": [
        "alphabet string language kleene star automata theory",
        "formal language theory basics Neso Academy",
    ],
    "toaf-transition-graphs": [
        "transition graph theory of automata explained",
        "generalized transition graph TG automata",
    ],
    "toaf-kleenes-theorem": [
        "Kleene's theorem automata theory proof explained",
        "equivalence of RE NFA DFA Kleene theorem",
    ],
    "toaf-transducers": [
        "Mealy and Moore machine automata with output",
        "transducers Moore vs Mealy machine Neso Academy",
    ],
    "toaf-tm-encoding-utm": [
        "Universal Turing Machine encoding explained",
        "universal turing machine Church Turing thesis",
    ],
    "toaf-post-variations": [
        "variations of Turing machine multi-tape nondeterministic",
        "Turing machine variants Post machine automata",
    ],
    "ca-abstractions-performance": [
        "CPU execution time CPI clock rate computer architecture",
        "processor performance metrics benchmarks MIPS",
    ],
    "ca-amdahl-power": [
        "Amdahl's law computer architecture explained",
        "Amdahl's law speedup power wall",
    ],
    "ca-datapath-control": [
        "single cycle vs multi cycle datapath MIPS RISC-V",
        "single cycle processor datapath control unit",
    ],
    "ca-hdl-simulator": [
        "Verilog vs VHDL hardware description language explained",
        "what is Verilog HDL computer architecture",
    ],
    "pdc-sync-async": [
        "synchronous vs asynchronous computing distributed systems",
        "blocking vs non-blocking communication parallel computing",
    ],
    "pdc-parallel-algos-arch": [
        "shared memory vs distributed memory parallel computing",
        "UMA NUMA SMP cluster parallel architecture",
    ],
    "pdc-interconnection-heterogeneity": [
        "interconnection network topologies mesh torus hypercube fat tree",
        "parallel computing interconnection topologies",
    ],
    "pdc-memory-consistency": [
        "memory consistency models sequential consistency explained",
        "cache coherence vs memory consistency parallel computing",
    ],
    "pdc-programming-models": [
        "data parallelism vs task parallelism explained",
        "parallel programming models shared distributed memory",
    ],
    "pdc-distributed-tools": [
        "Hadoop MapReduce HDFS ecosystem explained",
        "distributed computing tools Hadoop OpenStack AWS",
    ],
    "pdc-parallel-io-storage": [
        "parallel file system distributed storage striping explained",
        "FUSE filesystem in userspace explained",
    ],
    # Part B Prompt-Writing & Systems Framing
    "pb-format-rules": [
        "prompt engineering fundamentals how to write effective prompts",
        "structured prompt engineering best practices",
    ],
    "pb-7point-checklist": [
        "how to write great AI prompts role context constraints format",
        "prompt engineering framework RTCF CRISPE explained",
    ],
    "pb-c1-abstraction": [
        "software system architecture abstraction modeling DFD state machine",
        "system design requirements abstraction modeling",
    ],
    "pb-c2-formulation": [
        "root cause analysis problem framing systems engineering",
        "how to define problem statement stakeholders tradeoffs",
    ],
    "pb-c3-design-eval": [
        "tradeoff analysis non functional requirements failure mode system design",
        "evaluating system design alternatives metrics reliability",
    ],
    "pb-c4-tools-limits": [
        "LLM limitations hallucinations grounding AI verification",
        "AI assistant limitations prompt engineering reliability",
    ],
    "pb-c5-prompt-craft": [
        "prompt engineering structured output clarity ask clarifying questions",
        "how to structure complex prompts for LLMs",
    ],
    "pb-anchor-analysis": [
        "bad prompt vs good prompt engineering examples",
        "weak vs strong prompts comparison AI",
    ],
    "pb-timed-drill-1": [
        "system design flood early warning architecture case study",
        "disaster early warning system architecture IoT",
    ],
    "pb-timed-drill-2": [
        "system design case study framework step by step",
        "how to approach open ended system design problem",
    ],
}


def parse_duration_seconds(dur: str) -> int | None:
    if not dur or ":" not in dur:
        return None
    parts = dur.strip().split(":")
    try:
        nums = [int(p) for p in parts]
    except ValueError:
        return None
    if len(nums) == 2:
        return nums[0] * 60 + nums[1]
    if len(nums) == 3:
        return nums[0] * 3600 + nums[1] * 60 + nums[2]
    return None


def tokenize(text: str) -> set[str]:
    words = re.findall(r"[a-z0-9]+", text.lower())
    return {w for w in words if len(w) >= 2 and w not in STOPWORDS}


def search_youtube(query: str, timeout: int = 12) -> list[dict[str, Any]]:
    encoded = urllib.parse.quote(query)
    url = f"https://www.youtube.com/results?search_query={encoded}&sp=EgIQAQ%253D%253D"
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            html = resp.read().decode("utf-8", errors="ignore")
    except Exception:
        return []

    m = re.search(r"var ytInitialData = (\{.*?\});</script>", html)
    if not m:
        return []
    try:
        data = json.loads(m.group(1))
    except json.JSONDecodeError:
        return []

    results: list[dict[str, Any]] = []
    try:
        sections = (
            data["contents"]["twoColumnSearchResultsRenderer"]["primaryContents"]
            ["sectionListRenderer"]["contents"]
        )
    except (KeyError, TypeError):
        return []

    for sec in sections:
        items = sec.get("itemSectionRenderer", {}).get("contents", [])
        for it in items:
            vr = it.get("videoRenderer")
            if not vr:
                continue
            vid = vr.get("videoId")
            if not vid or len(vid) != 11:
                continue
            dur_text = vr.get("lengthText", {}).get("simpleText", "")
            dur_sec = parse_duration_seconds(dur_text)
            if dur_sec is None:
                # Skip live streams / premieres with no duration
                continue
            title = "".join(r.get("text", "") for r in vr.get("title", {}).get("runs", []))
            channel = "".join(
                r.get("text", "") for r in vr.get("ownerText", {}).get("runs", [])
            )
            desc = "".join(
                r.get("text", "")
                for r in vr.get("detailedMetadataSnippets", [{}])[0]
                .get("snippetText", {})
                .get("runs", [])
            ) if vr.get("detailedMetadataSnippets") else ""
            results.append(
                {
                    "videoId": vid,
                    "title": title.strip(),
                    "channel": channel.strip(),
                    "duration": dur_text.strip(),
                    "durationSeconds": dur_sec,
                    "snippet": desc.strip(),
                }
            )
    return results


def verify_oembed(video_id: str, timeout: int = 8) -> dict[str, str] | None:
    url = (
        "https://www.youtube.com/oembed?url="
        + urllib.parse.quote(f"https://www.youtube.com/watch?v={video_id}", safe="")
        + "&format=json"
    )
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            if resp.status != 200:
                return None
            data = json.loads(resp.read().decode("utf-8", errors="ignore"))
            if not data.get("title") or not data.get("author_name"):
                return None
            return {
                "title": str(data["title"]).strip(),
                "channel": str(data["author_name"]).strip(),
            }
    except Exception:
        return None


def score_candidate(cand: dict[str, Any], topic: dict[str, Any], extra_terms: set[str]) -> float:
    dur = cand["durationSeconds"]
    # Reject Shorts and very long lectures
    if dur < 90 or dur > 2100:
        return -1000.0

    title_l = cand["title"].lower()
    ch_l = cand["channel"].lower()

    for bad in BAD_TITLE_TERMS:
        if bad in title_l:
            return -500.0

    title_tokens = tokenize(cand["title"])
    topic_tokens = tokenize(topic["title"]) | extra_terms
    overlap = len(title_tokens & topic_tokens)

    # Require at least some relevance in title or snippet
    snippet_tokens = tokenize(cand.get("snippet", ""))
    snippet_overlap = len(snippet_tokens & topic_tokens)
    if overlap == 0 and snippet_overlap < 2:
        return -200.0

    score = 0.0
    score += overlap * 18.0
    score += min(snippet_overlap, 4) * 3.0

    # Strongly prefer 5–12 minutes (300–720s)
    if 300 <= dur <= 720:
        score += 35.0
    elif 210 <= dur <= 900:
        score += 24.0
    elif 150 <= dur <= 1200:
        score += 12.0
    elif dur <= 1500:
        score += 2.0
    else:
        score -= 10.0

    # Prefer reputable CS education channels
    for ch_name, bonus in TRUSTED_CHANNELS.items():
        if ch_name in ch_l:
            score += bonus
            break

    # Bonus for concise/revision keywords
    for good in ("explained", "in 5", "in 10", "summary", "revision", "difference", "vs", "example", "visual"):
        if good in title_l:
            score += 4.0

    # Slight penalty for overly generic non-English marker scripts (Hindi/Urdu titles) when English CS terms exist
    if re.search(r"[\u0600-\u06FF\u0900-\u097F]", cand["title"]):
        score -= 22.0
    if any(w in title_l for w in ("in hindi", "in urdu", "tamil", "telugu", "malayalam", "bengali", "bangla")):
        score -= 25.0

    return score


def build_queries(topic: dict[str, Any]) -> list[str]:
    tid = topic["topicId"]
    if tid in CUSTOM_QUERIES:
        return CUSTOM_QUERIES[tid]

    title = topic["title"]
    clean_title = re.sub(r"[—–()]", " ", title)
    clean_title = re.sub(r"\s+", " ", clean_title).strip()
    short = topic["subjectShort"]
    subj_name = topic["subjectName"]

    q1 = f"{clean_title} {subj_name} explained"
    q2 = f"{clean_title} {short} Neso Academy Gate Smashers"
    q3 = f"{clean_title} computer science tutorial"
    return [q1, q2, q3]


def process_topic(topic: dict[str, Any]) -> tuple[str, list[tuple[float, dict[str, Any]]]]:
    queries = build_queries(topic)
    extra_terms = tokenize(topic["groupTitle"])
    # Include query terms lightly for custom queries so Part B/broad topics score well
    if topic["topicId"] in CUSTOM_QUERIES:
        extra_terms |= tokenize(CUSTOM_QUERIES[topic["topicId"]][0])

    seen_ids: set[str] = set()
    scored: list[tuple[float, dict[str, Any]]] = []

    for idx, q in enumerate(queries):
        cands = search_youtube(q)
        for c in cands:
            vid = c["videoId"]
            if vid in seen_ids:
                continue
            seen_ids.add(vid)
            sc = score_candidate(c, topic, extra_terms)
            if sc > 0:
                scored.append((sc, c))
        # Early exit if we already have strong candidates
        scored.sort(key=lambda x: x[0], reverse=True)
        if idx >= 0 and len(scored) >= 6 and scored[0][0] >= 55:
            break
        if idx == 1 and len(scored) >= 4 and scored[0][0] >= 35:
            break
        time.sleep(0.15)

    scored.sort(key=lambda x: x[0], reverse=True)
    return topic["topicId"], scored[:12]


def make_description(topic: dict[str, Any], channel: str, duration: str) -> str:
    focus = topic.get("mcqFocus", "").strip()
    if focus:
        return f"Focused {duration} revision video by {channel} covering {topic['title']}. Key MCQ points: {focus}"
    return f"Focused {duration} revision video by {channel} explaining {topic['title']}."


def main() -> None:
    topics = json.loads(TOPICS_PATH.read_text(encoding="utf-8"))
    print(f"Loaded {len(topics)} topics from {TOPICS_PATH}", flush=True)

    # Phase 1: Parallel candidate search across YouTube
    candidates_by_id: dict[str, list[tuple[float, dict[str, Any]]]] = {}
    t0 = time.time()
    with ThreadPoolExecutor(max_workers=10) as pool:
        futures = {pool.submit(process_topic, t): t["topicId"] for t in topics}
        done = 0
        for fut in as_completed(futures):
            tid, cands = fut.result()
            candidates_by_id[tid] = cands
            done += 1
            if done % 20 == 0 or done == len(topics):
                print(f"  Searched {done}/{len(topics)} topics ({time.time() - t0:.1f}s)", flush=True)

    # Phase 2: Pre-verify top candidate per topic in parallel, then resolve any rare duplicates cleanly
    print("Verifying unique top candidates via YouTube oEmbed...", flush=True)
    # First pass: collect top 1 candidate per topic and check oEmbed in parallel
    oembed_cache: dict[str, dict[str, str] | None] = {}
    top_vids: set[str] = set()
    for t in topics:
        for _, c in candidates_by_id.get(t["topicId"], [])[:3]:
            top_vids.add(c["videoId"])

    def _check_oembed(vid: str) -> tuple[str, dict[str, str] | None]:
        return vid, verify_oembed(vid)

    with ThreadPoolExecutor(max_workers=12) as pool:
        for vid, res in pool.map(_check_oembed, list(top_vids)):
            oembed_cache[vid] = res

    used_vids: set[str] = set()
    records: list[dict[str, Any]] = []
    now_iso = datetime.now(timezone.utc).isoformat()

    verified_count = 0
    missing_topics: list[dict[str, Any]] = []

    for topic in topics:
        tid = topic["topicId"]
        cands = candidates_by_id.get(tid, [])
        chosen: dict[str, Any] | None = None

        for score, c in cands:
            vid = c["videoId"]
            if vid in used_vids:
                continue
            if vid in oembed_cache:
                oembed = oembed_cache[vid]
            else:
                oembed = verify_oembed(vid)
                oembed_cache[vid] = oembed
            if not oembed:
                continue
            used_vids.add(vid)
            chosen = {
                "topicId": tid,
                "status": "verified",
                "title": oembed["title"],
                "url": f"https://www.youtube.com/watch?v={vid}",
                "videoId": vid,
                "channel": oembed["channel"],
                "duration": c["duration"],
                "durationSeconds": c["durationSeconds"],
                "topicExplained": topic["title"],
                "description": make_description(topic, oembed["channel"], c["duration"]),
                "verifiedAt": now_iso,
            }
            break

        if chosen:
            records.append(chosen)
            verified_count += 1
        else:
            missing_topics.append(topic)
            records.append(
                {
                    "topicId": tid,
                    "status": "missing",
                    "title": None,
                    "url": None,
                    "videoId": None,
                    "channel": None,
                    "duration": None,
                    "durationSeconds": None,
                    "topicExplained": topic["title"],
                    "description": None,
                    "verifiedAt": now_iso,
                }
            )

    OUT_PATH.write_text(json.dumps(records, indent=2, ensure_ascii=False), encoding="utf-8")

    # Summary stats
    durs = [r["durationSeconds"] for r in records if r["status"] == "verified" and r["durationSeconds"]]
    avg_dur = (sum(durs) / len(durs) / 60.0) if durs else 0.0
    in_sweet_spot = sum(1 for d in durs if 240 <= d <= 900)
    channels: dict[str, int] = {}
    for r in records:
        if r["channel"]:
            channels[r["channel"]] = channels.get(r["channel"], 0) + 1
    top_channels = sorted(channels.items(), key=lambda x: x[1], reverse=True)[:12]

    print(f"\nDONE in {time.time() - t0:.1f}s -> {OUT_PATH}", flush=True)
    print(f"  Verified unique videos: {verified_count}/{len(topics)}", flush=True)
    print(f"  Missing videos:         {len(missing_topics)}", flush=True)
    print(f"  Average duration:       {avg_dur:.1f} min", flush=True)
    print(f"  4-15 min sweet spot:    {in_sweet_spot}/{verified_count}", flush=True)
    print("  Top channels:", flush=True)
    for ch, cnt in top_channels:
        print(f"    - {ch}: {cnt}", flush=True)
    if missing_topics:
        print("  Missing topic IDs:", flush=True)
        for t in missing_topics:
            print(f"    - {t['topicId']}: {t['title']}", flush=True)


if __name__ == "__main__":
    main()
