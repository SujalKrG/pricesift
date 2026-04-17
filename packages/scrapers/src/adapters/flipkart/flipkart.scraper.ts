import type { Scraper } from "../../base/scraper.interface";
import type { ScraperResult } from "../../base/scraper-result";
import { ScrapeFailedError, fetchProductHtml } from "../../base/scraper-result";
import { detectStockState, selectBestImage, selectBestTitle } from "../../base/extraction.utils";

const FLIPKART_HOST_PATTERN = /(^|\.)flipkart\.com$/i;
const FLIPKART_MIN_PRICE = 100;
const FLIPKART_PRICE_TOKEN_REGEX = /(?:₹|rs\.?|inr)?\s*([0-9]{1,3}(?:,[0-9]{3})+|[0-9]{4,})(?:\.[0-9]{1,2})?/i;
const FLIPKART_NOISY_PRICE_REGEX = /\b(mrp|original price|off|emi|protect promise fee|save|left|ratings?|reviews?)\b|%/i;
const FLIPKART_STRONG_NOISE_REGEX = /\b(mrp|original price|emi|protect promise fee)\b/i;

interface FlipkartPriceSelector {
  selector: string;
  weight: number;
}

interface FlipkartPriceCandidate {
  value: number;
  score: number;
  source: string;
  text: string;
}

const FLIPKART_PRICE_SELECTORS: FlipkartPriceSelector[] = [
  { selector: "div.Nx9bqj.CxhGGd", weight: 230 },
  { selector: "div.Nx9bqj", weight: 220 },
  { selector: "div._30jeq3._16Jk6d", weight: 210 },
  { selector: "div._30jeq3", weight: 200 },
  { selector: "[data-testid='price'] [class*='Nx9bqj']", weight: 210 },
  { selector: "[data-testid='price'] [class*='_30jeq3']", weight: 195 },
  { selector: "div._16Jk6d", weight: 170 },
  { selector: "meta[property='product:price:amount']", weight: 250 },
];

const FLIPKART_BUY_BOX_SELECTORS = [
  "div._1YokD2._2GoDe3",
  "div._16FRp0",
  "div._1AtVbE",
  "div._2cM9lP",
  "div[data-testid='detailsView']",
];

interface FlipkartDebugState {
  titleCandidates: string[];
  matchedPrimarySelectorTexts: string[];
  matchedFallbackTexts: string[];
  rejectedCandidates: Array<{ source: string; reason: string; text: string }>;
  buyActionFound: boolean;
  buyBoxFound: boolean;
  oldPriceElementsFound: number;
  buyBoxTextSnippet?: string;
  buyBoxHtmlSnippet?: string;
}

function isScraperDebugEnabled(): boolean {
  const value = process.env.SCRAPER_DEBUG?.trim().toLowerCase();
  return value === "true" || value === "1" || value === "yes" || value === "on";
}

function pushLimited<T>(target: T[], item: T, limit = 20): void {
  if (target.length < limit) {
    target.push(item);
  }
}

function logFlipkartDebug(event: string, payload: Record<string, unknown>): void {
  if (!isScraperDebugEnabled()) {
    return;
  }

  // Structured, bounded debug payload for local diagnosis.
  console.log(JSON.stringify({ event, scraper: "flipkart", ...payload }));
}

function parsePriceToken(raw: string): { value: number | null; reason?: string } {
  const match = raw.match(FLIPKART_PRICE_TOKEN_REGEX);
  if (!match?.[1]) {
    return { value: null, reason: "no_currency_like_token" };
  }

  const normalized = match[1].replace(/,/g, "");
  const value = Number.parseFloat(normalized);
  if (!Number.isFinite(value) || value < FLIPKART_MIN_PRICE) {
    return { value: null, reason: "below_minimum_or_invalid_number" };
  }

  return { value };
}

function getNodeText($: any, element: any): string {
  return $(element).text().replace(/\s+/g, " ").trim();
}

function hasOldPriceSignal($: any, element: any): boolean {
  const current = $(element);
  const classes = current.attr("class") ?? "";
  if (/_3I9_wc|line-through|strike/i.test(classes)) {
    return true;
  }

  if (current.is("s, strike, del")) {
    return true;
  }

  const styledParent = current.closest("[style*='line-through'], s, strike, del");
  return styledParent.length > 0;
}

function hasNoisyPriceContext($: any, element: any, text: string): { noisy: boolean; reason?: string } {
  if (FLIPKART_NOISY_PRICE_REGEX.test(text)) {
    return { noisy: true, reason: "noisy_price_text" };
  }

  const parentText = $(element)
    .closest("div, section, article")
    .first()
    .text()
    .replace(/\s+/g, " ")
    .trim();

  // Parent containers often include offer copy like "xx% off" next to the real price.
  // Keep this strict to strong old-price noise only, otherwise valid live prices are over-rejected.
  if (parentText && FLIPKART_STRONG_NOISE_REGEX.test(parentText)) {
    return { noisy: true, reason: "strong_noisy_parent_context" };
  }

  return { noisy: false };
}

function hasBuyBoxSignal($: any, element: any): boolean {
  const container = $(element).closest("section, div").first();
  const containerText = container.text().toLowerCase();

  if (/buy now|add to cart|delivery|offers|available/.test(containerText)) {
    return true;
  }

  if ($(element).closest("[data-testid='price']").length > 0) {
    return true;
  }

  return false;
}

function findBuyBoxRoot($: any): any | null {
  for (const selector of FLIPKART_BUY_BOX_SELECTORS) {
    const root = $(selector).first();
    if (root.length > 0) {
      return root;
    }
  }
  return null;
}

function collectFlipkartPriceCandidates(
  $: any,
  options: {
    root?: any;
    sourcePrefix: "primary" | "fallback";
    diagnostics: FlipkartDebugState;
  },
): FlipkartPriceCandidate[] {
  const candidates: FlipkartPriceCandidate[] = [];
  const { root, sourcePrefix, diagnostics } = options;

  const rootScope = root ?? $.root();

  for (const config of FLIPKART_PRICE_SELECTORS) {
    if (config.selector.startsWith("meta[")) {
      const metaValue = $(config.selector).attr("content");
      if (!metaValue) {
        continue;
      }
      const parsedMeta = parsePriceToken(metaValue);
      if (parsedMeta.value !== null) {
        candidates.push({
          value: parsedMeta.value,
          score: config.weight + 20,
          source: `${sourcePrefix}:meta:${config.selector}`,
          text: metaValue,
        });
      } else {
        pushLimited(diagnostics.rejectedCandidates, {
          source: `${sourcePrefix}:meta:${config.selector}`,
          reason: parsedMeta.reason ?? "meta_parse_rejected",
          text: metaValue,
        });
      }
      continue;
    }

    const elements = rootScope.find(config.selector).slice(0, sourcePrefix === "fallback" ? 14 : 8);
    if (elements.length === 0) {
      continue;
    }

    elements.each((_: unknown, node: any) => {
      const element = node;
      const text = getNodeText($, element);
      if (!text) {
        return;
      }

      if (sourcePrefix === "primary") {
        pushLimited(diagnostics.matchedPrimarySelectorTexts, text, 15);
      } else {
        pushLimited(diagnostics.matchedFallbackTexts, text, 20);
      }

      if (hasOldPriceSignal($, element)) {
        diagnostics.oldPriceElementsFound += 1;
        pushLimited(diagnostics.rejectedCandidates, {
          source: `${sourcePrefix}:${config.selector}`,
          reason: "old_price_signal",
          text,
        });
        return;
      }

      const noisy = hasNoisyPriceContext($, element, text);
      if (noisy.noisy) {
        pushLimited(diagnostics.rejectedCandidates, {
          source: `${sourcePrefix}:${config.selector}`,
          reason: noisy.reason ?? "noisy_context",
          text,
        });
        return;
      }

      const parsed = parsePriceToken(text);
      if (parsed.value === null) {
        pushLimited(diagnostics.rejectedCandidates, {
          source: `${sourcePrefix}:${config.selector}`,
          reason: parsed.reason ?? "price_parse_rejected",
          text,
        });
        return;
      }

      const hasCurrencySymbol = /₹|rs\.?|inr/i.test(text);
      const hasGrouping = /[0-9],[0-9]{3}/.test(text);
      const buyBoxBoost = hasBuyBoxSignal($, element) ? 28 : 0;
      const score = config.weight + buyBoxBoost + (hasCurrencySymbol ? 12 : 0) + (hasGrouping ? 10 : 0);
      candidates.push({
        value: parsed.value,
        score,
        source: `${sourcePrefix}:${config.selector}`,
        text,
      });
    });
  }

  if (sourcePrefix === "fallback") {
    const textNodes = rootScope.find("span, div, p").slice(0, 120);
    textNodes.each((_: unknown, node: any) => {
      const element = node;
      const text = getNodeText($, element);
      if (!/₹|rs\.?|inr/i.test(text)) {
        return;
      }

      pushLimited(diagnostics.matchedFallbackTexts, text, 25);

      if (hasOldPriceSignal($, element)) {
        diagnostics.oldPriceElementsFound += 1;
        pushLimited(diagnostics.rejectedCandidates, {
          source: "fallback:buybox_text_scan",
          reason: "old_price_signal",
          text,
        });
        return;
      }

      const noisy = hasNoisyPriceContext($, element, text);
      if (noisy.noisy) {
        pushLimited(diagnostics.rejectedCandidates, {
          source: "fallback:buybox_text_scan",
          reason: noisy.reason ?? "noisy_context",
          text,
        });
        return;
      }

      const parsed = parsePriceToken(text);
      if (parsed.value === null) {
        pushLimited(diagnostics.rejectedCandidates, {
          source: "fallback:buybox_text_scan",
          reason: parsed.reason ?? "price_parse_rejected",
          text,
        });
        return;
      }

      const hasGrouping = /[0-9],[0-9]{3}/.test(text);
      candidates.push({
        value: parsed.value,
        score: 165 + (hasGrouping ? 10 : 0),
        source: "fallback:buybox_text_scan",
        text,
      });
    });
  }

  return candidates;
}

function pickBestCandidate(candidates: FlipkartPriceCandidate[]): number | null {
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
      return candidate.value <= currentBest.value ? candidate : currentBest;
    }

    return currentBest;
  }, null as FlipkartPriceCandidate | null);

  return best?.value ?? null;
}

function getFirstAttr($: any, selector: string, attribute: string): string {
  return $(selector).first().attr(attribute)?.trim() ?? "";
}

function pickBestFromSrcSet(srcSet: string): string {
  if (!srcSet) {
    return "";
  }

  const candidates = srcSet
    .split(",")
    .map((part) => part.trim().split(/\s+/)[0] ?? "")
    .filter(Boolean);

  return candidates[candidates.length - 1] ?? candidates[0] ?? "";
}

function getMainImageCandidates($: any): Array<{ source: string; url: string; width?: number; height?: number }> {
  const selectedGalleryImage = $("img.DByuf4, img._396cs4, img._2r_T1I").filter((_: unknown, node: any) => {
    const element = node;
    const classes = ($(element).attr("class") ?? "").toLowerCase();
    return !/logo|icon|sprite|placeholder/.test(classes);
  }).first();

  const imageBySource = new Map<string, { source: string; url: string; width?: number; height?: number }>();
  const pushCandidate = (candidate: { source: string; url: string; width?: number; height?: number }) => {
    if (!candidate.url || !candidate.url.trim()) {
      return;
    }
    if (!imageBySource.has(candidate.source)) {
      imageBySource.set(candidate.source, candidate);
    }
  };

  pushCandidate({ source: "meta:og:image", url: getFirstAttr($, "meta[property='og:image']", "content") });
  pushCandidate({ source: "meta:twitter:image", url: getFirstAttr($, "meta[name='twitter:image']", "content") });
  pushCandidate({
    source: "selector:flipkart-selected-image",
    url: selectedGalleryImage.attr("src")?.trim() ?? selectedGalleryImage.attr("data-src")?.trim() ?? "",
    width: Number.parseInt(selectedGalleryImage.attr("width") ?? "", 10),
    height: Number.parseInt(selectedGalleryImage.attr("height") ?? "", 10),
  });
  pushCandidate({
    source: "selector:flipkart-selected-image-srcset",
    url: pickBestFromSrcSet(selectedGalleryImage.attr("srcset")?.trim() ?? selectedGalleryImage.attr("data-srcset")?.trim() ?? ""),
  });
  pushCandidate({
    source: "selector:itemprop-image",
    url: getFirstAttr($, "img[itemprop='image']", "src"),
    width: Number.parseInt(getFirstAttr($, "img[itemprop='image']", "width"), 10),
    height: Number.parseInt(getFirstAttr($, "img[itemprop='image']", "height"), 10),
  });
  pushCandidate({
    source: "selector:itemprop-image-srcset",
    url: pickBestFromSrcSet(getFirstAttr($, "img[itemprop='image']", "srcset")),
  });

  const galleryFallback = $("img[src*='rukminim'], img[data-src*='rukminim']").slice(0, 6);
  galleryFallback.each((index: unknown, node: any) => {
    const image = $(node);
    const src = image.attr("src")?.trim() ?? image.attr("data-src")?.trim() ?? "";
    pushCandidate({ source: `selector:rukminim[${String(index)}]`, url: src });

    const srcset = image.attr("srcset")?.trim() ?? image.attr("data-srcset")?.trim() ?? "";
    pushCandidate({
      source: `selector:rukminim-srcset[${String(index)}]`,
      url: pickBestFromSrcSet(srcset),
    });
  });

  return Array.from(imageBySource.values());
}

function detectFlipkartStock($: any): boolean {
  const bodyText = $.text();
  const buyNowButton = $("button").filter((_: unknown, node: any) => {
    const text = $(node).text().toLowerCase();
    return text.includes("buy now") || text.includes("add to cart");
  }).first();

  const hasEnabledPurchaseAction =
    buyNowButton.length > 0 &&
    buyNowButton.attr("disabled") === undefined &&
    buyNowButton.attr("aria-disabled") !== "true";

  logFlipkartDebug("stock_signals", {
    buyActionFound: buyNowButton.length > 0,
    buyActionEnabled: hasEnabledPurchaseAction,
  });

  return detectStockState(bodyText, hasEnabledPurchaseAction);
}

function collectPricesFromJsonValue(value: unknown, source: string): FlipkartPriceCandidate[] {
  const candidates: FlipkartPriceCandidate[] = [];

  if (value === null || value === undefined) {
    return candidates;
  }

  if (typeof value === "number") {
    if (Number.isFinite(value) && value >= FLIPKART_MIN_PRICE) {
      candidates.push({
        value,
        score: 150,
        source,
        text: String(value),
      });
    }
    return candidates;
  }

  if (typeof value === "string") {
    const parsed = parsePriceToken(value);
    if (parsed.value !== null) {
      candidates.push({
        value: parsed.value,
        score: 150,
        source,
        text: value,
      });
    }
    return candidates;
  }

  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index += 1) {
      candidates.push(...collectPricesFromJsonValue(value[index], `${source}[${index}]`));
    }
    return candidates;
  }

  if (typeof value === "object") {
    const record = value as Record<string, unknown>;

    const knownPriorityKeys: Array<{ key: string; weight: number }> = [
      { key: "sellingPrice", weight: 230 },
      { key: "finalPrice", weight: 220 },
      { key: "currentPrice", weight: 210 },
      { key: "discountedPrice", weight: 200 },
      { key: "price", weight: 180 },
    ];

    for (const entry of knownPriorityKeys) {
      if (!(entry.key in record)) {
        continue;
      }

      const keyValueCandidates = collectPricesFromJsonValue(record[entry.key], `${source}.${entry.key}`);
      for (const candidate of keyValueCandidates) {
        candidates.push({
          ...candidate,
          score: Math.max(candidate.score, entry.weight),
        });
      }
    }

    // Handle LD+JSON offers shape.
    if ("offers" in record) {
      const offersCandidates = collectPricesFromJsonValue(record.offers, `${source}.offers`);
      for (const candidate of offersCandidates) {
        candidates.push({
          ...candidate,
          score: Math.max(candidate.score, 190),
        });
      }
    }

    for (const [key, nested] of Object.entries(record)) {
      const normalizedKey = key.toLowerCase();
      if (
        normalizedKey.includes("mrp") ||
        normalizedKey.includes("original") ||
        normalizedKey.includes("strike") ||
        normalizedKey.includes("old")
      ) {
        continue;
      }
      if (knownPriorityKeys.some((entry) => entry.key === key) || key === "offers") {
        continue;
      }
      candidates.push(...collectPricesFromJsonValue(nested, `${source}.${key}`));
    }
  }

  return candidates;
}

function collectScriptPriceCandidates($: any, diagnostics: FlipkartDebugState): FlipkartPriceCandidate[] {
  const scriptCandidates: FlipkartPriceCandidate[] = [];

  const ldJsonScripts = $("script[type='application/ld+json']").slice(0, 6);
  ldJsonScripts.each((index: unknown, node: any) => {
    const raw = ($(node).html() ?? "").trim();
    if (!raw) {
      return;
    }

    try {
      const parsed = JSON.parse(raw);
      const extracted = collectPricesFromJsonValue(parsed, `script:ldjson[${String(index)}]`);
      for (const candidate of extracted) {
        scriptCandidates.push({
          ...candidate,
          score: Math.max(candidate.score, 175),
        });
      }
    } catch {
      pushLimited(diagnostics.rejectedCandidates, {
        source: `script:ldjson[${String(index)}]`,
        reason: "json_parse_failed",
        text: raw.slice(0, 120),
      });
    }
  });

  const inlineScripts = $("script").slice(0, 20);
  inlineScripts.each((index: unknown, node: any) => {
    const raw = ($(node).html() ?? "").trim();
    if (!raw) {
      return;
    }

    if (!/sellingPrice|finalPrice|currentPrice|discountedPrice/i.test(raw)) {
      return;
    }

    const regex = /"(sellingPrice|finalPrice|currentPrice|discountedPrice|price)"\s*:\s*"?([0-9]{3,}(?:\.[0-9]{1,2})?)"?/gi;
    for (const match of raw.matchAll(regex)) {
      const key = match[1] ?? "price";
      const valueToken = match[2] ?? "";
      const parsed = parsePriceToken(valueToken);
      if (parsed.value === null) {
        pushLimited(diagnostics.rejectedCandidates, {
          source: `script:inline[${String(index)}].${key}`,
          reason: parsed.reason ?? "script_value_rejected",
          text: valueToken,
        });
        continue;
      }

      const weightByKey: Record<string, number> = {
        sellingPrice: 228,
        finalPrice: 218,
        currentPrice: 208,
        discountedPrice: 198,
        price: 176,
      };

      scriptCandidates.push({
        value: parsed.value,
        score: weightByKey[key] ?? 170,
        source: `script:inline[${String(index)}].${key}`,
        text: valueToken,
      });
    }
  });

  return scriptCandidates;
}

function collectImagesFromJsonValue(value: unknown, source: string): Array<{ source: string; url: string }> {
  const results: Array<{ source: string; url: string }> = [];

  if (value === null || value === undefined) {
    return results;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("//")) {
      results.push({ source, url: trimmed });
    }
    return results;
  }

  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index += 1) {
      results.push(...collectImagesFromJsonValue(value[index], `${source}[${index}]`));
    }
    return results;
  }

  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    const imageKeys = ["image", "imageUrl", "mediaUrl", "image_url", "thumbnail"];

    for (const key of imageKeys) {
      if (key in record) {
        results.push(...collectImagesFromJsonValue(record[key], `${source}.${key}`));
      }
    }

    for (const [key, nested] of Object.entries(record)) {
      if (imageKeys.includes(key)) {
        continue;
      }
      results.push(...collectImagesFromJsonValue(nested, `${source}.${key}`));
    }
  }

  return results;
}

function collectScriptImageCandidates($: any): Array<{ source: string; url: string }> {
  const candidates: Array<{ source: string; url: string }> = [];

  const ldJsonScripts = $("script[type='application/ld+json']").slice(0, 6);
  ldJsonScripts.each((index: unknown, node: any) => {
    const raw = ($(node).html() ?? "").trim();
    if (!raw) {
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      candidates.push(...collectImagesFromJsonValue(parsed, `script:ldjson[${String(index)}]`));
    } catch {
      // no-op
    }
  });

  return candidates;
}

export class FlipkartScraper implements Scraper {
  canHandle(url: string): boolean {
    try {
      const host = new URL(url).hostname;
      return FLIPKART_HOST_PATTERN.test(host);
    } catch {
      return false;
    }
  }

  async scrape(url: string): Promise<ScraperResult> {
    const html = await fetchProductHtml(url);
    const { load } = require("cheerio") as typeof import("cheerio");
    const $ = load(html);
    const hostname = new URL(url).hostname;

    const diagnostics: FlipkartDebugState = {
      titleCandidates: [],
      matchedPrimarySelectorTexts: [],
      matchedFallbackTexts: [],
      rejectedCandidates: [],
      buyActionFound: false,
      buyBoxFound: false,
      oldPriceElementsFound: 0,
    };

    const titleCandidates = [
      { source: "selector:flipkart-primary-title", value: $("span.VU-ZEz").first().text() },
      { source: "selector:flipkart-h1-span", value: $("h1.yhB1nd span, h1._6EBuvT span").first().text() },
      { source: "selector:h1", value: $("h1").first().text() },
      { source: "meta:og:title", value: getFirstAttr($, "meta[property='og:title']", "content") },
      { source: "meta:twitter:title", value: getFirstAttr($, "meta[name='twitter:title']", "content") },
      { source: "document:title", value: $("title").first().text() },
    ];
    diagnostics.titleCandidates = titleCandidates.map((candidate) => candidate.value.trim()).filter(Boolean).slice(0, 8);
    const title = selectBestTitle(titleCandidates, "Flipkart");

    if (!title) {
      throw new ScrapeFailedError("Unable to extract Flipkart product title");
    }

    const buyBoxRoot = findBuyBoxRoot($);
    diagnostics.buyBoxFound = Boolean(buyBoxRoot && buyBoxRoot.length > 0);
    if (buyBoxRoot && buyBoxRoot.length > 0) {
      diagnostics.buyBoxTextSnippet = buyBoxRoot.text().replace(/\s+/g, " ").trim().slice(0, 500);
      diagnostics.buyBoxHtmlSnippet = buyBoxRoot.html()?.replace(/\s+/g, " ").trim().slice(0, 500);
    }

    const buyNowButton = $("button").filter((_: unknown, node: any) => {
      const text = $(node).text().toLowerCase();
      return text.includes("buy now") || text.includes("add to cart");
    }).first();
    diagnostics.buyActionFound = buyNowButton.length > 0;

    const primaryCandidates = collectFlipkartPriceCandidates($, {
      sourcePrefix: "primary",
      diagnostics,
    });
    const allCandidates: FlipkartPriceCandidate[] = [...primaryCandidates];
    let selectedPriceCandidate = pickBestCandidate(allCandidates);

    if (selectedPriceCandidate === null && buyBoxRoot && buyBoxRoot.length > 0) {
      const fallbackCandidates = collectFlipkartPriceCandidates($, {
        root: buyBoxRoot,
        sourcePrefix: "fallback",
        diagnostics,
      });
      allCandidates.push(...fallbackCandidates);
      selectedPriceCandidate = pickBestCandidate(allCandidates);
    }

    if (selectedPriceCandidate === null) {
      const scriptCandidates = collectScriptPriceCandidates($, diagnostics);
      allCandidates.push(...scriptCandidates);
      selectedPriceCandidate = pickBestCandidate(allCandidates);
    }

    const price = selectedPriceCandidate;
    if (price === null) {
      logFlipkartDebug("price_extraction_failed", {
        url,
        hostname,
        titleCandidates: diagnostics.titleCandidates,
        matchedPrimarySelectorTexts: diagnostics.matchedPrimarySelectorTexts,
        matchedFallbackTexts: diagnostics.matchedFallbackTexts,
        buyActionFound: diagnostics.buyActionFound,
        buyBoxFound: diagnostics.buyBoxFound,
        oldPriceElementsFound: diagnostics.oldPriceElementsFound,
        rejectedCandidates: diagnostics.rejectedCandidates,
        buyBoxTextSnippet: diagnostics.buyBoxTextSnippet,
        buyBoxHtmlSnippet: diagnostics.buyBoxHtmlSnippet,
      });
      throw new ScrapeFailedError("Unable to extract Flipkart current selling price");
    }

    logFlipkartDebug("price_extraction_success", {
      url,
      hostname,
      selectedPrice: price,
      title,
      buyActionFound: diagnostics.buyActionFound,
      buyBoxFound: diagnostics.buyBoxFound,
      oldPriceElementsFound: diagnostics.oldPriceElementsFound,
      matchedPrimarySelectorTexts: diagnostics.matchedPrimarySelectorTexts,
      matchedFallbackTexts: diagnostics.matchedFallbackTexts,
      rejectedCandidates: diagnostics.rejectedCandidates,
    });

    const imageCandidates = [
      ...getMainImageCandidates($),
      ...collectScriptImageCandidates($).map((candidate) => ({
        source: candidate.source,
        url: candidate.url,
      })),
    ];

    const imageUrl = selectBestImage(imageCandidates, url);
    logFlipkartDebug("image_extraction", {
      url,
      imageCandidateCount: imageCandidates.length,
      selectedImageUrl: imageUrl ?? null,
    });
    const inStock = detectFlipkartStock($);

    return {
      title,
      imageUrl,
      price,
      currency: "INR",
      inStock,
      store: "Flipkart",
    };
  }
}
