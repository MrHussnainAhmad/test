"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Download, ExternalLink, FileText } from "lucide-react";
import { TECHNICAL_SUBJECTS } from "@/data/syllabus";
import { LOCAL_PDF_PATH } from "@/lib/site";

function clampPage(val: string | null): number {
  const n = Number.parseInt(val ?? "1", 10);
  if (Number.isNaN(n) || n < 1) return 1;
  if (n > 76) return 76;
  return n;
}

export function PdfViewerClient() {
  const searchParams = useSearchParams();
  const initialPage = clampPage(searchParams.get("page"));
  const [page, setPage] = useState<number>(initialPage);

  useEffect(() => {
    setPage(clampPage(searchParams.get("page")));
  }, [searchParams]);

  const pdfSrc = `${LOCAL_PDF_PATH}#page=${page}&toolbar=1&navpanes=0`;

  const quickJumps: Array<{ label: string; page: number }> = [
    { label: "Cover / Overview", page: 1 },
    { label: "Part B Rubric", page: 13 },
    ...TECHNICAL_SUBJECTS.map((s) => ({
      label: s.shortName,
      page: s.pdfPage,
    })),
  ];

  return (
    <div className="space-y-5">
      <div
        className="flex flex-wrap items-center justify-between gap-2 text-xs"
        style={{ color: "var(--text-muted)" }}
      >
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Nisaab360
        </Link>
        <span className="font-mono text-[11px]">76 pages · Hosted locally</span>
      </div>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div
            className="flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider"
            style={{ color: "var(--text-muted)" }}
          >
            <FileText className="h-3.5 w-3.5" />
            Official HEC Document
          </div>
          <h1
            className="text-2xl font-bold tracking-tight sm:text-3xl"
            style={{ color: "var(--text-primary)" }}
          >
            HEC NSCT 2027 Syllabus PDF
          </h1>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Read the complete official Framework, Design and Specification PDF
            right here — no redirect to hec.gov.pk.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <a
            href={LOCAL_PDF_PATH}
            download="HEC-NSCT-2027-Official-Syllabus.pdf"
            className="pressable inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium"
            style={{
              backgroundColor: "var(--text-primary)",
              color: "var(--bg-surface)",
            }}
          >
            <Download className="h-3.5 w-3.5" />
            Download PDF (2.3 MB)
          </a>
          <a
            href={LOCAL_PDF_PATH}
            target="_blank"
            rel="noopener noreferrer"
            className="pressable inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors hover:bg-[var(--bg-subtle)]"
            style={{
              backgroundColor: "var(--bg-surface)",
              border: "1px solid var(--border-strong)",
              color: "var(--text-primary)",
            }}
          >
            Open raw PDF
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </header>

      {/* Quick Subject Page Jumps */}
      <div className="hairline-panel flex flex-wrap items-center gap-1.5 rounded-xl px-3.5 py-2.5">
        <span
          className="mr-1 font-mono text-[10.5px] uppercase tracking-wider"
          style={{ color: "var(--text-muted)" }}
        >
          Jump to:
        </span>
        {quickJumps.map((item) => {
          const active = page === item.page;
          return (
            <button
              key={`${item.label}-${item.page}`}
              type="button"
              onClick={() => setPage(item.page)}
              className="pressable rounded-md px-2 py-1 font-mono text-[11px] font-medium transition-colors"
              style={
                active
                  ? {
                      backgroundColor: "var(--text-primary)",
                      color: "var(--bg-surface)",
                    }
                  : {
                      backgroundColor: "var(--bg-subtle)",
                      color: "var(--text-secondary)",
                    }
              }
            >
              {item.label}{" "}
              <span className={active ? "opacity-75" : "opacity-60"}>
                p.{item.page}
              </span>
            </button>
          );
        })}
      </div>

      {/* Embedded Local PDF Viewer */}
      <section className="hairline-panel overflow-hidden rounded-xl">
        <iframe
          key={page}
          src={pdfSrc}
          title="Official HEC NSCT 2027 Framework, Design and Specification PDF"
          className="h-[78vh] min-h-[540px] w-full border-0 bg-neutral-900/5"
        />
      </section>

      <p
        className="text-center text-[11.5px]"
        style={{ color: "var(--text-muted)" }}
      >
        On some mobile browsers, inline PDF preview may not scroll all pages —
        use <strong>Open raw PDF</strong> or <strong>Download PDF</strong> above
        for the best mobile reading experience.
      </p>
    </div>
  );
}
