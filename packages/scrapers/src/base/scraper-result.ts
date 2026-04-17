export interface ScraperResult {
  title: string;
  imageUrl?: string;
  price: number;
  currency: string;
  inStock: boolean;
  store: string;
}

export class UnsupportedUrlError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnsupportedUrlError";
  }
}

export class ScrapeFailedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ScrapeFailedError";
  }
}

const PRICE_SELECTORS = [
  "meta[property='product:price:amount']",
  "meta[property='og:price:amount']",
  "[itemprop='price']",
  ".a-price .a-offscreen",
  ".price",
  ".product-price",
  "[data-price]",
];

function extractTextPrice(input: string): number | null {
  const cleaned = input.replace(/,/g, "");
  const matches = cleaned.match(/(\d+(?:\.\d{1,2})?)/g);
  if (!matches || matches.length === 0) {
    return null;
  }

  for (const token of matches) {
    const value = Number.parseFloat(token);
    if (Number.isFinite(value) && value > 0) {
      return value;
    }
  }

  return null;
}

function detectCurrency(text: string): string {
  const haystack = text.toUpperCase();
  if (haystack.includes("INR") || haystack.includes(" RS") || haystack.includes("₹")) {
    return "INR";
  }
  if (haystack.includes("EUR") || haystack.includes("€")) {
    return "EUR";
  }
  return "USD";
}

export function parseHtmlToResult(html: string, store: string): ScraperResult {
  if (!html || !html.trim()) {
    throw new ScrapeFailedError("Received empty HTML while scraping product page");
  }

  const { load } = require("cheerio") as typeof import("cheerio");
  const $ = load(html);

  const title = (
    $("meta[property='og:title']").attr("content") ||
    $("h1").first().text() ||
    $("title").text()
  ).trim();

  if (!title) {
    throw new ScrapeFailedError("Unable to extract product title from page");
  }

  const imageUrl = (
    $("meta[property='og:image']").attr("content") ||
    $("img[itemprop='image']").attr("src") ||
    undefined
  )?.trim();

  let priceValue: number | null = null;

  for (const selector of PRICE_SELECTORS) {
    const element = $(selector).first();
    if (element.length === 0) {
      continue;
    }

    const candidate =
      element.attr("content") ||
      element.attr("value") ||
      element.attr("data-price") ||
      element.text();

    if (!candidate) {
      continue;
    }

    priceValue = extractTextPrice(candidate);
    if (priceValue !== null) {
      break;
    }
  }

  if (priceValue === null) {
    priceValue = extractTextPrice($.text());
  }

  if (priceValue === null) {
    throw new ScrapeFailedError("Unable to detect price from page content");
  }

  const bodyText = $.text();
  const inStock = !/out of stock|currently unavailable|unavailable/i.test(bodyText);
  const currency = detectCurrency(bodyText);

  return {
    title,
    imageUrl,
    price: priceValue,
    currency,
    inStock,
    store,
  };
}

export async function fetchProductHtml(url: string): Promise<string> {
  let parsed: URL;

  try {
    parsed = new URL(url);
  } catch {
    throw new UnsupportedUrlError("Invalid product URL");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new UnsupportedUrlError("Only http/https URLs are supported");
  }

  const response = await fetch(parsed.toString(), {
    headers: {
      "user-agent": "PriceSiftBot/0.1 (+https://pricesift.local)",
      accept: "text/html,application/xhtml+xml",
    },
  });

  if (!response.ok) {
    throw new ScrapeFailedError(`Failed to fetch product page: ${response.status}`);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("text/html")) {
    throw new ScrapeFailedError("URL did not return an HTML document");
  }

  return response.text();
}