import { PackType, ProductSKU } from '../data/types';

export type MatchType = 'EXACT' | 'NORMALIZED' | 'FUZZY' | 'AMBIGUOUS' | 'UNKNOWN';

export interface ProductMatchResult {
  matchedProductId: string | null;
  matchedProduct: ProductSKU | null;
  matchType: MatchType;
  confidence: number;
  candidates: Array<{ product: ProductSKU; score: number }>;
  reason: string;
}

export interface ParsedPackInfo {
  packQty?: number;
  sizeMl?: string;
  pt?: PackType;
}

export function normalizeBrandCode(code: string): string {
  const clean = (code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (/^\d+$/.test(clean)) {
    return String(parseInt(clean, 10));
  }
  return clean;
}

export function normalizeProductText(text: string): string {
  return (text || '')
    .toUpperCase()
    .replace(/['"`’]/g, '')
    .replace(/\bWHIKSY\b/g, 'WHISKY')
    .replace(/\bEXPENCES\b/g, 'EXPENSES')
    .replace(/[^A-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parsePackInfo(raw: string): ParsedPackInfo {
  const s = (raw || '').toUpperCase().trim();
  if (!s) return {};

  // Match "12 | 750 ml", "24x375ml", "48 / 180 ml"
  const packAndMl = s.match(/(\d{1,3})\s*[|xX*\/]\s*(\d{2,4})\s*ML/);
  if (packAndMl) {
    const packQty = parseInt(packAndMl[1], 10);
    const ml = `${packAndMl[2]}ml`;
    return { packQty, sizeMl: ml, pt: inferPtFromMl(packAndMl[2], packQty) };
  }

  const mlMatch = s.match(/\b(\d{2,4})\s*ML\b/);
  if (mlMatch) {
    const mlVal = mlMatch[1];
    const pt = inferPtFromMl(mlVal);
    return {
      sizeMl: `${mlVal}ml`,
      pt,
      packQty: pt ? defaultPackQty(pt) : undefined,
    };
  }

  if (/\b2\s*L(?:TR)?\b/.test(s)) return { pt: '2L', sizeMl: '2000ml', packQty: 4 };
  if (/\b1\s*L(?:TR)?\b/.test(s)) return { pt: '1L', sizeMl: '1000ml', packQty: 9 };

  // Standalone Pack Type codes: Q, P, N, D, LB, SB, TIN
  const ptToken = s.match(/\b(2L|1L|LB|SB|TIN|Q|P|N|D)\b/);
  if (ptToken) {
    const pt = ptToken[1] as PackType;
    return {
      pt,
      sizeMl: defaultSizeMl(pt),
      packQty: defaultPackQty(pt),
    };
  }

  return {};
}

export function inferPtFromMl(mlStr: string, packQty?: number): PackType | undefined {
  const ml = parseInt(mlStr, 10);
  if (ml === 2000 || ml === 1800) return '2L';
  if (ml === 1000) return '1L';
  if (ml === 750 || ml === 700) return 'Q';
  if (ml === 650) return 'LB';
  if (ml === 500) return packQty === 24 ? 'TIN' : 'LB';
  if (ml === 375) return 'P';
  if (ml === 330) return 'SB';
  if (ml === 180) return 'N';
  if (ml === 90 || ml === 60 || ml === 50) return 'D';
  return undefined;
}

export function defaultPackQty(pt: PackType): number {
  switch (pt) {
    case '2L': return 4;
    case '1L': return 9;
    case 'Q': return 12;
    case 'P': return 24;
    case 'N': return 48;
    case 'D': return 96;
    case 'LB': return 12;
    case 'SB': return 24;
    case 'TIN': return 24;
  }
}

export function defaultSizeMl(pt: PackType): string {
  switch (pt) {
    case '2L': return '2000ml';
    case '1L': return '1000ml';
    case 'Q': return '750ml';
    case 'P': return '375ml';
    case 'N': return '180ml';
    case 'D': return '90ml';
    case 'LB': return '650ml';
    case 'SB': return '330ml';
    case 'TIN': return '500ml';
  }
}

function diceTokenSimilarity(a: string, b: string): number {
  const tokA = new Set(normalizeProductText(a).split(' ').filter(Boolean));
  const tokB = new Set(normalizeProductText(b).split(' ').filter(Boolean));
  if (tokA.size === 0 || tokB.size === 0) return 0;
  let inter = 0;
  for (const t of tokA) {
    if (tokB.has(t)) inter++;
  }
  const jaccard = (2 * inter) / (tokA.size + tokB.size);

  // Also check substring / prefix containment
  const na = normalizeProductText(a);
  const nb = normalizeProductText(b);
  if (na === nb) return 1;
  if (na.length >= 4 && (nb.includes(na) || na.includes(nb))) {
    return Math.max(jaccard, 0.84);
  }
  return jaccard;
}

function sizeMatches(p: ProductSKU, pack: ParsedPackInfo): boolean | null {
  if (!pack.sizeMl && !pack.pt && !pack.packQty) return null;
  if (pack.sizeMl && normalizeProductText(p.sizeMl) === normalizeProductText(pack.sizeMl)) return true;
  if (pack.pt && p.pt === pack.pt) return true;
  if (pack.packQty && p.packQty === pack.packQty) return true;
  return false;
}

/**
 * Matches an extracted product row against the existing product catalogue.
 * Never silently guesses across ambiguous pack sizes or low-confidence fuzzy matches.
 */
export function matchCatalogProduct(
  input: {
    brandNo?: string;
    brandName?: string;
    packRaw?: string;
    mrp?: number | null;
  },
  catalogue: ProductSKU[]
): ProductMatchResult {
  const code = normalizeBrandCode(input.brandNo || '');
  const name = normalizeProductText(input.brandName || '');
  const pack = parsePackInfo(input.packRaw || '');

  // 1. Brand-number exact/normalized matching
  if (code) {
    const codeMatches = catalogue.filter((p) => normalizeBrandCode(p.brandNo) === code);
    if (codeMatches.length > 0) {
      const sizeFiltered = codeMatches.filter((p) => sizeMatches(p, pack) === true);

      if (sizeFiltered.length === 1) {
        const matched = sizeFiltered[0];
        const mrpClose = input.mrp != null ? Math.abs(matched.mrp - input.mrp) <= 15 : true;
        return {
          matchedProductId: matched.id,
          matchedProduct: matched,
          matchType: mrpClose && (!name || diceTokenSimilarity(name, matched.brandName) >= 0.65) ? 'EXACT' : 'NORMALIZED',
          confidence: mrpClose ? 1.0 : 0.9,
          candidates: [{ product: matched, score: 1.0 }],
          reason: `Matched brandNo ${code} + pack ${matched.pt} (${matched.sizeMl}).`,
        };
      }

      if (sizeFiltered.length > 1) {
        const mrpMatch = input.mrp != null ? sizeFiltered.filter((p) => Math.abs(p.mrp - input.mrp!) <= 5) : [];
        if (mrpMatch.length === 1) {
          return {
            matchedProductId: mrpMatch[0].id,
            matchedProduct: mrpMatch[0],
            matchType: 'NORMALIZED',
            confidence: 0.94,
            candidates: sizeFiltered.map((p) => ({ product: p, score: 0.9 })),
            reason: `Matched brandNo ${code} + pack + MRP ₹${input.mrp}.`,
          };
        }
        return {
          matchedProductId: null,
          matchedProduct: null,
          matchType: 'AMBIGUOUS',
          confidence: 0.65,
          candidates: sizeFiltered.map((p) => ({ product: p, score: 0.7 })),
          reason: `Multiple SKUs share brandNo ${code} and pack ${pack.sizeMl || pack.pt}.`,
        };
      }

      // Brand code exists in catalogue, but pack size was missing or did not match any SKU for that code
      if (codeMatches.length === 1 && !pack.sizeMl && !pack.pt) {
        return {
          matchedProductId: codeMatches[0].id,
          matchedProduct: codeMatches[0],
          matchType: 'NORMALIZED',
          confidence: 0.86,
          candidates: [{ product: codeMatches[0], score: 0.86 }],
          reason: `Single SKU for brandNo ${code}; pack size inferred (${codeMatches[0].sizeMl}).`,
        };
      }

      return {
        matchedProductId: null,
        matchedProduct: null,
        matchType: 'AMBIGUOUS',
        confidence: 0.55,
        candidates: codeMatches.map((p) => ({ product: p, score: 0.6 })),
        reason: pack.sizeMl || pack.pt
          ? `BrandNo ${code} found, but pack size "${input.packRaw}" did not match its catalogue packs (${codeMatches.map((c) => c.sizeMl).join(', ')}).`
          : `BrandNo ${code} has ${codeMatches.length} pack variants (${codeMatches.map((c) => c.pt).join('/')}); pack size required.`,
      };
    }
  }

  // 2. Name + pack similarity matching
  if (name) {
    const scored = catalogue
      .map((p) => {
        const sim = diceTokenSimilarity(name, p.brandName);
        const sMatch = sizeMatches(p, pack);
        const score = sMatch === true ? sim * 1.05 : sMatch === false ? sim * 0.65 : sim;
        return { product: p, score: Math.min(1, +score.toFixed(3)), rawSim: sim, sMatch };
      })
      .filter((x) => x.rawSim >= 0.55)
      .sort((a, b) => b.score - a.score);

    if (scored.length > 0) {
      const top = scored[0];
      const second = scored[1];

      if (top.rawSim >= 0.9 && top.sMatch === true && (!second || top.score - second.score >= 0.08)) {
        return {
          matchedProductId: top.product.id,
          matchedProduct: top.product,
          matchType: 'NORMALIZED',
          confidence: +top.score.toFixed(2),
          candidates: scored.slice(0, 5).map((s) => ({ product: s.product, score: s.score })),
          reason: `Matched normalized brand name & pack (${top.product.sizeMl}).`,
        };
      }

      if (top.rawSim >= 0.72 && (!second || top.score - second.score >= 0.08) && top.sMatch !== false) {
        return {
          matchedProductId: top.product.id,
          matchedProduct: top.product,
          matchType: 'FUZZY',
          confidence: +top.score.toFixed(2),
          candidates: scored.slice(0, 5).map((s) => ({ product: s.product, score: s.score })),
          reason: `Fuzzy match (${Math.round(top.score * 100)}%) to ${top.product.brandName}.`,
        };
      }

      if (top.rawSim >= 0.65) {
        return {
          matchedProductId: null,
          matchedProduct: null,
          matchType: 'AMBIGUOUS',
          confidence: +top.score.toFixed(2),
          candidates: scored.slice(0, 5).map((s) => ({ product: s.product, score: s.score })),
          reason: `Ambiguous brand/pack match (${scored.length} possible SKU matches). Manual selection required.`,
        };
      }
    }
  }

  return {
    matchedProductId: null,
    matchedProduct: null,
    matchType: 'UNKNOWN',
    confidence: 0,
    candidates: [],
    reason: `Unknown product (${code || 'no brand no'} / ${input.brandName || 'unnamed'}).`,
  };
}

