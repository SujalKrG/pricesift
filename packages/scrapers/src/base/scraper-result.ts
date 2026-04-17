export interface ScraperResult {
  title: string;
  imageUrl?: string;
  price: number;
  currency: string;
  inStock: boolean;
  store: string;
}

import {
  detectStockState,
  resolveStoreNameFromUrl,
  selectBestImage,
  selectBestTitle,
} from "./extraction.utils";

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

interface PriceSelector {
  selector: string;
  source: string;
  weight: number;
}

interface PriceCandidate {
  value: number;
  score: number;
}

const MIN_REALISTIC_PRICE = 100;

const PRICE_SELECTORS: PriceSelector[] = [
  { selector: "meta[property='product:price:amount']", source: "meta:product:price:amount", weight: 170 },
  { selector: "meta[property='og:price:amount']", source: "meta:og:price:amount", weight: 160 },
  { selector: "meta[name='twitter:data1']", source: "meta:twitter:data1", weight: 145 },
  { selector: "#priceblock_dealprice, #priceblock_ourprice, .a-price .a-offscreen", source: "selector:amazon-primary", weight: 155 },
  { selector: "[data-testid='price'], [data-testid='selling-price']", source: "selector:data-testid-price", weight: 150 },
  { selector: ".Nx9bqj", source: "selector:flipkart-current", weight: 155 },
  { selector: "._30jeq3", source: "selector:flipkart-legacy-current", weight: 150 },
  { selector: "[itemprop='price']", source: "selector:itemprop-price", weight: 140 },
  { selector: "[data-price]", source: "selector:data-price", weight: 135 },
  { selector: ".price, .product-price", source: "selector:generic-price", weight: 120 },
];

const CURRENCY_VALUE_REGEX = /(?:₹|rs\.?|inr)\s*([0-9]{1,3}(?:,[0-9]{3})+|[0-9]{4,})(?:\.[0-9]{1,2})?/gi;
const LARGE_NUMBER_REGEX = /\b([0-9]{1,3}(?:,[0-9]{3})+|[0-9]{4,})(?:\.[0-9]{1,2})?\b/g;
const NOISY_PRICE_CONTEXT_REGEX = /\b(off|ratings?|reviews?|left|sold|save)\b|%/i;

function parseNumericToken(token: string): number | null {
  const numeric = token.replace(/,/g, "");
  const value = Number.parseFloat(numeric);
  if (!Number.isFinite(value)) {
    return null;
  }
  if (value < MIN_REALISTIC_PRICE) {
    return null;
  }
  return value;
}

function hasNoisyContext(rawText: string, matchIndex: number, matchLength: number): boolean {
  const lower = rawText.toLowerCase();
  const start = Math.max(0, matchIndex - 24);
  const end = Math.min(lower.length, matchIndex + matchLength + 24);
  const window = lower.slice(start, end);
  return NOISY_PRICE_CONTEXT_REGEX.test(window);
}

function collectPriceCandidatesFromText(input: string, sourceWeight: number, allowPlainNumberFallback: boolean): PriceCandidate[] {
  const candidates: PriceCandidate[] = [];

  if (!input || !input.trim()) {
    return candidates;
  }

  const currencyMatches = input.matchAll(CURRENCY_VALUE_REGEX);
  for (const match of currencyMatches) {
    const token = match[1];
    const full = match[0];
    const index = match.index ?? 0;
    if (!token || !full) {
      continue;
    }
    if (hasNoisyContext(input, index, full.length)) {
      continue;
    }

    const parsed = parseNumericToken(token);
    if (parsed === null) {
      continue;
    }

    const grouped = token.includes(",");
    const digitCount = token.replace(/[^0-9]/g, "").length;
    candidates.push({
      value: parsed,
      score: sourceWeight + 40 + (grouped ? 12 : 0) + (digitCount >= 5 ? 10 : 0),
    });
  }

  if (!allowPlainNumberFallback) {
    return candidates;
  }

  const plainMatches = input.matchAll(LARGE_NUMBER_REGEX);
  for (const match of plainMatches) {
    const token = match[1];
    const full = match[0];
    const index = match.index ?? 0;
    if (!token || !full) {
      continue;
    }
    if (hasNoisyContext(input, index, full.length)) {
      continue;
    }

    const parsed = parseNumericToken(token);
    if (parsed === null) {
      continue;
    }

    const grouped = token.includes(",");
    const digitCount = token.replace(/[^0-9]/g, "").length;
    candidates.push({
      value: parsed,
      score: sourceWeight + (grouped ? 18 : 0) + (digitCount >= 5 ? 8 : 0),
    });
  }

  return candidates;
}

function pickBestPriceCandidate(candidates: PriceCandidate[]): number | null {
  if (candidates.length === 0) {
    return null;
  }

  const best = candidates.reduce((currentBest, candidate) => {
    if (!currentBest) {
      return candidate;
    }

    if (candidate.score > currentBest.score) {
      return candidate;
    }

    if (candidate.score === currentBest.score) {
      // Tie-break on higher value to avoid tiny/fragmented captures when scores are equal.
      return candidate.value >= currentBest.value ? candidate : currentBest;
    }

    return currentBest;
  }, null as PriceCandidate | null);

  return best?.value ?? null;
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

export function parseHtmlToResult(html: string, pageUrl: string, storeHint?: string): ScraperResult {
  if (!html || !html.trim()) {
    throw new ScrapeFailedError("Received empty HTML while scraping product page");
  }

  const { load } = require("cheerio") as typeof import("cheerio");
  const $ = load(html);

  const store = resolveStoreNameFromUrl(pageUrl, storeHint);

  const titleCandidates = [
    { source: "meta:og:title", value: $("meta[property='og:title']").attr("content") ?? "" },
    { source: "meta:twitter:title", value: $("meta[name='twitter:title']").attr("content") ?? "" },
    { source: "meta:title", value: $("meta[name='title']").attr("content") ?? "" },
    { source: "selector:#productTitle", value: $("#productTitle").first().text() },
    { source: "selector:h1[itemprop='name']", value: $("h1[itemprop='name']").first().text() },
    { source: "selector:[data-testid='product-title']", value: $("[data-testid='product-title']").first().text() },
    { source: "selector:main h1", value: $("main h1").first().text() },
    { source: "selector:h1", value: $("h1").first().text() },
    { source: "document:title", value: $("title").first().text() },
  ];

  const title = selectBestTitle(titleCandidates, store);

  if (!title) {
    throw new ScrapeFailedError("Unable to extract product title from page");
  }

  const heroImageElement = $("main img").filter((_, element) => {
    const src = $(element).attr("src") ?? $(element).attr("data-src") ?? "";
    return src.length > 0;
  }).first();

  const imageCandidates = [
    { source: "meta:product:image", url: $("meta[property='product:image']").attr("content") ?? "" },
    { source: "meta:og:image", url: $("meta[property='og:image']").attr("content") ?? "" },
    { source: "meta:twitter:image", url: $("meta[name='twitter:image']").attr("content") ?? "" },
    {
      source: "selector:#landingImage[data-old-hires]",
      url: $("#landingImage").attr("data-old-hires") ?? "",
      width: Number.parseInt($("#landingImage").attr("width") ?? "", 10),
      height: Number.parseInt($("#landingImage").attr("height") ?? "", 10),
    },
    {
      source: "selector:#landingImage[src]",
      url: $("#landingImage").attr("src") ?? "",
      width: Number.parseInt($("#landingImage").attr("width") ?? "", 10),
      height: Number.parseInt($("#landingImage").attr("height") ?? "", 10),
    },
    {
      source: "selector:img[itemprop='image']",
      url: $("img[itemprop='image']").first().attr("src") ?? "",
      width: Number.parseInt($("img[itemprop='image']").first().attr("width") ?? "", 10),
      height: Number.parseInt($("img[itemprop='image']").first().attr("height") ?? "", 10),
    },
    {
      source: "selector:[data-testid='product-image'] img",
      url: $("[data-testid='product-image'] img").first().attr("src") ?? "",
      width: Number.parseInt($("[data-testid='product-image'] img").first().attr("width") ?? "", 10),
      height: Number.parseInt($("[data-testid='product-image'] img").first().attr("height") ?? "", 10),
    },
    {
      source: "selector:main img",
      url: heroImageElement.attr("src") ?? heroImageElement.attr("data-src") ?? "",
      width: Number.parseInt(heroImageElement.attr("width") ?? "", 10),
      height: Number.parseInt(heroImageElement.attr("height") ?? "", 10),
    },
  ].filter((candidate) => candidate.url.trim().length > 0);

  const imageUrl = selectBestImage(imageCandidates, pageUrl);

  const priceCandidates: PriceCandidate[] = [];

  for (const selectorConfig of PRICE_SELECTORS) {
    const elements = $(selectorConfig.selector).slice(0, 4);
    if (elements.length === 0) {
      continue;
    }

    elements.each((_, element) => {
      const el = $(element);
      const rawValue =
        el.attr("content") ||
        el.attr("value") ||
        el.attr("data-price") ||
        el.text();

      if (!rawValue || !rawValue.trim()) {
        return;
      }

      const fromSelector = collectPriceCandidatesFromText(rawValue, selectorConfig.weight, true);
      priceCandidates.push(...fromSelector);
    });
  }

  // Last-resort fallback: full-document scan only for explicit currency-like values.
  const documentLevelCandidates = collectPriceCandidatesFromText($.text(), 35, false);
  priceCandidates.push(...documentLevelCandidates);

  const priceValue = pickBestPriceCandidate(priceCandidates);

  if (priceValue === null) {
    throw new ScrapeFailedError("Unable to detect price from page content");
  }

  const bodyText = $.text();
  const addToCartButton = $("#add-to-cart-button, button[name='submit.add-to-cart'], [data-testid*='add-to-cart']").first();
  const hasEnabledPurchaseAction =
    addToCartButton.length > 0 &&
    addToCartButton.attr("disabled") === undefined &&
    addToCartButton.attr("aria-disabled") !== "true";
  const inStock = detectStockState(bodyText, hasEnabledPurchaseAction);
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
