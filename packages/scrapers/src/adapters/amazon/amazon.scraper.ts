import type { ScraperResult } from "../../base/scraper-result";
import type { Scraper } from "../../base/scraper.interface";
import { fetchProductHtml, parseHtmlToResult } from "../../base/scraper-result";

const AMAZON_HOST_PATTERN = /(^|\.)amazon\./i;

export class AmazonScraper implements Scraper {
  canHandle(url: string): boolean {
    try {
      const host = new URL(url).hostname;
      return AMAZON_HOST_PATTERN.test(host);
    } catch {
      return false;
    }
  }

  async scrape(url: string): Promise<ScraperResult> {
    const html = await fetchProductHtml(url);
    return parseHtmlToResult(html, url, "Amazon");
  }
}
