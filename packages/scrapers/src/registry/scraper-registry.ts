import type { Scraper } from "../base/scraper.interface";
import { UnsupportedUrlError } from "../base/scraper-result";
import { AmazonScraper } from "../adapters/amazon/amazon.scraper";
import { FlipkartScraper } from "../adapters/flipkart/flipkart.scraper";
import { GenericScraper } from "../adapters/generic/generic.scraper";

export class ScraperRegistry {
  private readonly genericScraper: Scraper;

  constructor(private readonly scrapers: Scraper[] = [new AmazonScraper(), new FlipkartScraper()], genericScraper: Scraper = new GenericScraper()) {
    this.genericScraper = genericScraper;
  }

  resolve(url: string): Scraper {
    const matched = this.scrapers.find((scraper) => scraper.canHandle(url));
    if (matched) {
      return matched;
    }

    if (this.genericScraper.canHandle(url)) {
      return this.genericScraper;
    }

    throw new UnsupportedUrlError("Unsupported product URL");
  }
}
