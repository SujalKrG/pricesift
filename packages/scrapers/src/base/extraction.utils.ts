interface TextCandidate {
  value: string;
  source: string;
}

interface ImageCandidate {
  url: string;
  source: string;
  width?: number;
  height?: number;
}

const KNOWN_STORE_NAMES = [
  { pattern: /(^|\.)amazon\./i, name: "Amazon" },
  { pattern: /(^|\.)flipkart\./i, name: "Flipkart" },
  { pattern: /(^|\.)myntra\./i, name: "Myntra" },
];

const KNOWN_TLDS = new Set([
  "com",
  "in",
  "co",
  "org",
  "net",
  "io",
  "dev",
  "app",
  "shop",
  "store",
]);

function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function titleCase(value: string): string {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function cleanToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function stripStoreSuffix(title: string, storeName: string): string {
  if (!storeName) {
    return title;
  }

  let cleaned = title;
  const escapedStoreName = storeName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const suffixPatterns = [
    new RegExp(`\\s*[|:>\\-]\\s*${escapedStoreName}(?:\\.[a-z]{2,3})?$`, "i"),
    new RegExp(`\\s*[|:>\\-]\\s*${escapedStoreName}\\s+India$`, "i"),
    new RegExp(`\\s*[|:>\\-]\\s*Buy\\s+Online\\s+at\\s+Best\\s+Price\\s+in\\s+India$`, "i"),
  ];

  let changed = true;
  while (changed) {
    changed = false;
    for (const pattern of suffixPatterns) {
      const next = cleaned.replace(pattern, "").trim();
      if (next !== cleaned) {
        cleaned = next;
        changed = true;
      }
    }
  }

  return cleaned;
}

function normalizeTitle(value: string, storeName: string): string {
  const normalized = normalizeWhitespace(value)
    .replace(/\s*[|:>\\-]\s*[|:>\\-]+\s*/g, " | ")
    .replace(/\s+\|\s+/g, " | ")
    .trim();
  return stripStoreSuffix(normalized, storeName);
}

function isGenericTitle(value: string, storeName: string): boolean {
  if (!value || value.length < 3) {
    return true;
  }

  const token = cleanToken(value);
  const genericTokens = new Set([
    "amazon",
    "flipkart",
    "myntra",
    "home",
    "homepage",
    "shopping",
    "onlineshopping",
    "products",
    "category",
    "generic",
  ]);

  if (genericTokens.has(token)) {
    return true;
  }

  if (cleanToken(storeName) === token) {
    return true;
  }

  if (/^(home|online shopping|shop online|welcome)$/i.test(value)) {
    return true;
  }

  if (/^(amazon|flipkart|myntra)\b/i.test(value) && value.split(/\s+/).length <= 2) {
    return true;
  }

  return false;
}

function normalizeImageUrl(value: string, pageUrl: string): string | null {
  try {
    const parsed = new URL(value, pageUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function isLikelyProductImage(candidate: ImageCandidate): boolean {
  const lower = candidate.url.toLowerCase();

  if (lower.startsWith("data:") || lower.startsWith("blob:")) {
    return false;
  }

  if (/\.(svg|ico)(\?|$)/i.test(lower)) {
    return false;
  }

  if (/(logo|icon|sprite|avatar|favicon|brand|placeholder|spacer|pixel|banner)/i.test(lower)) {
    return false;
  }

  if (typeof candidate.width === "number" && typeof candidate.height === "number") {
    if (candidate.width < 120 || candidate.height < 120) {
      return false;
    }
  }

  const sizeMatch = lower.match(/(\d{1,3})x(\d{1,3})/);
  if (sizeMatch) {
    const width = Number.parseInt(sizeMatch[1] ?? "0", 10);
    const height = Number.parseInt(sizeMatch[2] ?? "0", 10);
    if (width > 0 && height > 0 && (width < 120 || height < 120)) {
      return false;
    }
  }

  return true;
}

export function resolveStoreNameFromUrl(url: string, fallbackStore?: string): string {
  try {
    const hostname = new URL(url).hostname.toLowerCase();

    for (const knownStore of KNOWN_STORE_NAMES) {
      if (knownStore.pattern.test(hostname)) {
        return knownStore.name;
      }
    }

    const hostParts = hostname
      .replace(/^www\./, "")
      .replace(/^m\./, "")
      .split(".")
      .filter(Boolean);

    if (hostParts.length === 0) {
      return fallbackStore ? titleCase(fallbackStore) : "Generic";
    }

    let root = hostParts[0] ?? "";

    if (hostParts.length >= 2) {
      root = hostParts[hostParts.length - 2] ?? root;
    }

    if (hostParts.length >= 3) {
      const secondLevel = hostParts[hostParts.length - 2] ?? "";
      const tld = hostParts[hostParts.length - 1] ?? "";
      if (KNOWN_TLDS.has(secondLevel) && KNOWN_TLDS.has(tld)) {
        root = hostParts[hostParts.length - 3] ?? root;
      }
    }

    const cleaned = titleCase(root.replace(/[-_]+/g, " "));
    return cleaned || (fallbackStore ? titleCase(fallbackStore) : "Generic");
  } catch {
    return fallbackStore ? titleCase(fallbackStore) : "Generic";
  }
}

export function selectBestTitle(candidates: TextCandidate[], storeName: string): string | null {
  const seen = new Set<string>();
  const normalizedCandidates = candidates
    .map((candidate) => ({
      value: normalizeTitle(candidate.value, storeName),
      source: candidate.source,
    }))
    .filter((candidate) => candidate.value.length > 0)
    .filter((candidate) => {
      const key = cleanToken(candidate.value);
      if (!key || seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });

  for (const candidate of normalizedCandidates) {
    if (!isGenericTitle(candidate.value, storeName)) {
      return candidate.value;
    }
  }

  return normalizedCandidates[0]?.value ?? null;
}

export function selectBestImage(candidates: ImageCandidate[], pageUrl: string): string | undefined {
  for (const candidate of candidates) {
    const normalizedUrl = normalizeImageUrl(candidate.url, pageUrl);
    if (!normalizedUrl) {
      continue;
    }

    if (!isLikelyProductImage({ ...candidate, url: normalizedUrl })) {
      continue;
    }

    return normalizedUrl;
  }

  return undefined;
}

export function detectStockState(pageText: string, hasEnabledPurchaseAction: boolean): boolean {
  const normalizedText = pageText.toLowerCase().replace(/\s+/g, " ");

  const strongOutOfStockPatterns = [
    /\bout of stock\b/,
    /\bcurrently unavailable\b/,
    /\bsold out\b/,
    /\btemporarily out of stock\b/,
    /\bnot available\b/,
    /\bunavailable\b/,
  ];

  const inStockPatterns = [
    /\bin stock\b/,
    /\bavailable now\b/,
    /\badd to cart\b/,
    /\bbuy now\b/,
    /\border now\b/,
  ];

  const hasStrongOutSignal = strongOutOfStockPatterns.some((pattern) => pattern.test(normalizedText));
  const hasInSignal = inStockPatterns.some((pattern) => pattern.test(normalizedText));

  if (hasStrongOutSignal && !hasInSignal && !hasEnabledPurchaseAction) {
    return false;
  }

  if (hasInSignal || hasEnabledPurchaseAction) {
    return true;
  }

  // Conservative fallback: unknown state should not be treated as unavailable.
  return true;
}

