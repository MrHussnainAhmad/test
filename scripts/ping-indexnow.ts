import { TECHNICAL_SUBJECTS } from "../src/data/syllabus";
import { LOCAL_PDF_PATH, SITE_URL } from "../src/lib/site";

const INDEXNOW_KEY = "f818cb95a93043f18ff131c49a3936e0";
const host = new URL(SITE_URL).host;

const urlList = [
  `${SITE_URL}/`,
  `${SITE_URL}/subjects`,
  `${SITE_URL}/syllabus-pdf`,
  `${SITE_URL}${LOCAL_PDF_PATH}`,
  `${SITE_URL}/faq`,
  `${SITE_URL}/part-b`,
  ...TECHNICAL_SUBJECTS.map((s) => `${SITE_URL}/subjects/${s.slug}`),
];

async function main() {
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host,
      key: INDEXNOW_KEY,
      keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
      urlList,
    }),
  });

  const text = await res.text();
  console.log(`IndexNow status: ${res.status} (${urlList.length} URLs)`);
  if (text) console.log(text);
  if (!res.ok) process.exit(1);
}

void main();
