export interface ScraperResult {
  title: string;
  price: number;
  currency: string;
  available: boolean;
}

export interface Scraper {
  canHandle(url: string): boolean;
  scrape(url: string): Promise<ScraperResult>;
}