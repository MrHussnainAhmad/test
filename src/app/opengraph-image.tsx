import { ImageResponse } from "next/og";

export const alt =
  "NSCT 2027 Study Studio — HEC NSCT 2027 Syllabus, Outlines & Checklist (BS CS)";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0d0d0f",
          color: "#f4f4f5",
          padding: "72px 80px",
          fontFamily: "sans-serif",
          borderTop: "6px solid #5e6ad2",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#1a1a1f",
                border: "1px solid #32323a",
                borderRadius: 12,
                fontSize: 28,
                fontWeight: 700,
                color: "#ffffff",
              }}
            >
              N
            </div>
            <span
              style={{
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: "-0.02em",
                color: "#f4f4f5",
              }}
            >
              NSCT 2027 Study Studio
            </span>
          </div>
          <span
            style={{
              fontSize: 20,
              color: "#a1a1aa",
              border: "1px solid #27272a",
              borderRadius: 999,
              padding: "8px 18px",
            }}
          >
            nisaab360.app
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <span
            style={{
              fontSize: 22,
              fontWeight: 600,
              color: "#8b93e6",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            HEC NSCT 2027 · BS Computer Science
          </span>
          <span
            style={{
              fontSize: 64,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#ffffff",
            }}
          >
            Official Syllabus, Outlines &amp; Study Checklist
          </span>
          <span
            style={{
              fontSize: 26,
              color: "#a1a1aa",
              lineHeight: 1.4,
            }}
          >
            13 Official Subjects · 262 Topics · Part B Rubric · Short Revision
            Videos
          </span>
        </div>

        <div
          style={{
            display: "flex",
            gap: 28,
            fontSize: 20,
            color: "#d4d4d8",
            borderTop: "1px solid #27272a",
            paddingTop: 24,
          }}
        >
          <span>Computing Core (75%)</span>
          <span style={{ color: "#3f3f46" }}>·</span>
          <span>BS CS Domain Core (25%)</span>
          <span style={{ color: "#3f3f46" }}>·</span>
          <span>No personal info required</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
