import type { ScraperResult } from "../../base/scraper.interface";

export async function scrapeFlipkart(_url: string): Promise<ScraperResult> {
  return {
    title: "",
    price: 0,
    currency: "INR",
    available: false,
  };
}