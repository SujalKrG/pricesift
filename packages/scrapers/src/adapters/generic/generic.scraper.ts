import type { ScraperResult } from "../../base/scraper-result";
import type { Scraper } from "../../base/scraper.interface";
import { fetchProductHtml, parseHtmlToResult } from "../../base/scraper-result";

export class GenericScraper implements Scraper {
  canHandle(url: string): boolean {
    try {
      const parsed = new URL(url);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }

  async scrape(url: string): Promise<ScraperResult> {
    const html = await fetchProductHtml(url);
    return parseHtmlToResult(html, url, "Generic");
  }
}
