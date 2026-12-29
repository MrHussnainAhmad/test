import React, { Suspense } from "react";
import type { Metadata } from "next";
import { LOCAL_PDF_PATH, OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";
import { PdfViewerClient } from "@/components/PdfViewerClient";

const title = "Official HEC NSCT 2027 Syllabus PDF (BS CS)";
const description =
  "Read and download the complete 76-page official HEC NSCT 2027 Framework, Design and Specification PDF directly online — jump to any CS subject page.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: [
    "HEC NSCT 2027 PDF",
    "NSCT syllabus PDF download",
    "HEC NSCT specification PDF",
    "NSCT 2027 framework PDF",
    "HEC NSCT BS CS PDF",
  ],
  alternates: {
    canonical: "/syllabus-pdf",
  },
  openGraph: {
    type: "article",
    url: `${SITE_URL}/syllabus-pdf`,
    title: `${title} | ${SITE_NAME}`,
    description,
    siteName: SITE_NAME,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | ${SITE_NAME}`,
    description,
    images: [OG_IMAGE.url],
  },
};

export default function SyllabusPdfPage() {
  const pageUrl = `${SITE_URL}/syllabus-pdf`;
  const pdfUrl = `${SITE_URL}${LOCAL_PDF_PATH}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: SITE_NAME,
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Syllabus PDF",
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "DigitalDocument",
        name: "HEC NSCT 2027 — Framework, Design and Specification PDF",
        description,
        url: pageUrl,
        contentUrl: pdfUrl,
        encodingFormat: "application/pdf",
        publisher: {
          "@type": "Organization",
          name: SITE_NAME,
          url: SITE_URL,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Suspense
        fallback={
          <div
            className="hairline-panel rounded-xl px-5 py-12 text-center text-xs"
            style={{ color: "var(--text-muted)" }}
          >
            Loading PDF viewer…
          </div>
        }
      >
        <PdfViewerClient />
      </Suspense>
    </>
  );
}
