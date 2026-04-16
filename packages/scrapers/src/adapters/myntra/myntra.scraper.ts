import type { ScraperResult } from "../../base/scraper.interface";

export async function scrapeMyntra(_url: string): Promise<ScraperResult> {
  return {
    title: "",
    price: 0,
    currency: "INR",
    available: false,
  };
}