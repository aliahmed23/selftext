import { JSDOM } from "jsdom";
import { Readability } from "@mozilla/readability";

export async function fetchAndParse(url: string) {
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; SelfTextBot/1.0)" },
  });
  const html = await res.text();

  const dom = new JSDOM(html, { url });
  const article = new Readability(dom.window.document).parse();

  return {
    title: article?.title ?? dom.window.document.title ?? null,
    content: article?.textContent?.trim() ?? null,
    domain: new URL(url).hostname.replace(/^www\./, ""),
  };
}
