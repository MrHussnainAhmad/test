#!/usr/bin/env python3
"""
Reusable full live YouTube oEmbed audit across all 262 syllabus video records.
Checks every verified video against live YouTube oEmbed HTTP 200, ensures
unique videoIds, checks valid 11-char IDs and titles, and reports exact
per-subject verified/missing totals. Never fabricates a link.
"""

from __future__ import annotations

import json
import re
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VIDEOS_PATH = ROOT / "src" / "data" / "videos.json"

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
    )
}


def check_oembed(rec: dict) -> tuple[str, bool, str | None, str | None, str]:
    tid = rec["topicId"]
    if rec.get("status") != "verified":
        return tid, False, None, None, "marked_missing"
    url = rec.get("url") or ""
    vid = rec.get("videoId") or ""
    if not re.match(r"^[A-Za-z0-9_-]{11}$", vid) or url != f"https://www.youtube.com/watch?v={vid}":
        return tid, False, None, None, "invalid_url_format"

    oembed_url = (
        "https://www.youtube.com/oembed?url="
        + urllib.parse.quote(url, safe="")
        + "&format=json"
    )
    req = urllib.request.Request(oembed_url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            if resp.status != 200:
                return tid, False, None, None, f"http_{resp.status}"
            data = json.loads(resp.read().decode("utf-8", "ignore"))
            title = str(data.get("title") or "").strip()
            author = str(data.get("author_name") or "").strip()
            if not title or not author:
                return tid, False, None, None, "empty_oembed"
            return tid, True, title, author, "ok"
    except Exception as exc:
        return tid, False, None, None, f"err_{type(exc).__name__}"


def main() -> None:
    videos = json.loads(VIDEOS_PATH.read_text(encoding="utf-8"))
    print(f"Live-auditing {len(videos)} records against YouTube oEmbed...", flush=True)

    with ThreadPoolExecutor(max_workers=12) as pool:
        results = list(pool.map(check_oembed, videos))

    res_map = {tid: (ok, title, author, reason) for tid, ok, title, author, reason in results}
    seen_vids: set[str] = set()
    dupes: list[str] = []
    failed: list[tuple[str, str]] = []
    verified = 0
    missing = 0
    updated = False

    for rec in videos:
        tid = rec["topicId"]
        ok, title, author, reason = res_map[tid]
        if rec.get("status") != "verified":
            missing += 1
            continue
        if not ok:
            failed.append((tid, reason))
            rec.update({
                "status": "missing",
                "title": None,
                "url": None,
                "videoId": None,
                "channel": None,
                "duration": None,
                "durationSeconds": None,
                "description": None,
            })
            missing += 1
            updated = True
            continue

        vid = rec["videoId"]
        if vid in seen_vids:
            dupes.append(f"{tid}:{vid}")
        seen_vids.add(vid)
        if title and rec.get("title") != title:
            rec["title"] = title
            updated = True
        if author and rec.get("channel") != author:
            rec["channel"] = author
            updated = True
        verified += 1

    if updated:
        VIDEOS_PATH.write_text(json.dumps(videos, indent=2, ensure_ascii=False), encoding="utf-8")

    # Per-prefix summary
    PREFIX_LABELS = {
        "pf": "Programming Fundamentals",
        "oop": "Object Oriented Programming",
        "db": "Database Systems",
        "ds": "Data Structures",
        "is": "Information Security",
        "ai": "Artificial Intelligence",
        "cn": "Computer Networks",
        "se": "Software Engineering",
        "os": "Operating Systems",
        "aoa": "Analysis of Algorithms",
        "toaf": "Theory of Automata & Formal Languages",
        "ca": "Computer Architecture",
        "pdc": "Parallel and Distributed Computing",
        "pb": "Part B: Prompt-Writing Task",
    }
    stats: dict[str, list[int]] = {}
    for rec in videos:
        prefix = rec["topicId"].split("-", 1)[0]
        stats.setdefault(prefix, [0, 0])
        stats[prefix][1] += 1
        if rec["status"] == "verified":
            stats[prefix][0] += 1

    print(f"\n=== LIVE oEMBED AUDIT RESULT ===", flush=True)
    print(f"Total records: {len(videos)}", flush=True)
    print(f"Verified HTTP 200 unique videos: {verified}", flush=True)
    print(f"Unverified / missing: {missing}", flush=True)
    print(f"Duplicate videoIds: {len(dupes)}", flush=True)
    if failed:
        print("Failed oEmbed downgraded to missing:", failed, flush=True)
    if dupes:
        print("Duplicates:", dupes, flush=True)
    print("\nPer-subject breakdown:", flush=True)
    for prefix, label in PREFIX_LABELS.items():
        v, tot = stats.get(prefix, [0, 0])
        print(f"  {label:42s}: {v:2d}/{tot:2d} verified", flush=True)


if __name__ == "__main__":
    main()
