import type { Scraper } from "../base/scraper.interface";

export class ScraperRegistry {
  constructor(private readonly scrapers: Scraper[]) {}

  getScraper(url: string): Scraper | undefined {
    return this.scrapers.find((scraper) => scraper.canHandle(url));
  }
}