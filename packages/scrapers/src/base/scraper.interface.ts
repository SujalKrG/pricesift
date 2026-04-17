import type { ScraperResult } from "./scraper-result";

export interface Scraper {
  canHandle(url: string): boolean;
  scrape(url: string): Promise<ScraperResult>;
}