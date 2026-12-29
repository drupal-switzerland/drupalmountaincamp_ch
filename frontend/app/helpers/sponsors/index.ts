export const SPONSOR_YEAR = 2027
export const SPONSORSHIP_PATH = '/sponsorship'
// Spots per package on /sponsorship; Bronze has no limit.
export const TIER_SPOTS: Record<string, number> = {
  platinum: 3,
  gold: 5,
  silver: 8,
  bronze: Infinity,
}
export const PLATINUM_SPOTS = TIER_SPOTS.platinum!

export type LogoBox = {
  maxWidth: number
  height: number
}

// maxWidth caps the logo (tile width minus its side padding); height is the
// whole tile's. The logo scales to fit inside both.
export const LOGO_BOXES = {
  // Homepage card in a 3-column grid.
  card: { maxWidth: 260, height: 140 },
  // Sponsors page pills (3px border, 32px side padding): 320, 280, 250, 190 wide.
  pillPlatinum: { maxWidth: 250, height: 160 },
  pillGold: { maxWidth: 210, height: 138 },
  pillSilver: { maxWidth: 180, height: 124 },
  pillSmall: { maxWidth: 120, height: 104 },
  // Footer: rows of equal tiles, so the row sets the width of a tile.
  footerPlatinum: { maxWidth: 300, height: 176 },
  footerGold: { maxWidth: 260, height: 160 },
  footerStandard: { maxWidth: 200, height: 112 },
  footerPartner: { maxWidth: 144, height: 90 },
} satisfies Record<string, LogoBox>

/**
 * Tiles per row for a footer tier: rows of nearly the same length, never more
 * than `max` in one. A tier with few sponsors keeps the tile width of `min`.
 */
export function tilesPerRow(
  count: number,
  { min, max }: { min: number; max: number },
): number {
  const rows = Math.max(1, Math.ceil(count / max))
  return Math.max(min, Math.ceil(count / rows))
}

/**
 * A logo that is its own tile: the full tile height at the logo's own shape,
 * or less when that would be wider than the tiles next to it.
 */
export function bareTileStyle(
  tileWidth: number,
  height: number,
  logo: { width: number; height: number } | null,
) {
  const { width: w, height: h } = logo ?? { width: tileWidth, height }
  return {
    width: `min(${tileWidth}px, calc(var(--tile-height, ${height}px) * ${(w / h).toFixed(3)}))`,
    maxWidth: '100%',
    aspectRatio: `${w} / ${h}`,
  }
}

type Derivative = { urlPath?: string | null; width?: number | null }

/**
 * srcset of the usable derivatives, smallest first, so the browser fetches
 * the smallest one that covers the logo's rendered width on the screen's
 * pixel density. One entry per width.
 */
export function logoSrcset(
  derivatives: (Derivative | null | undefined)[],
  toPath: (url: string) => string = (url) => url,
): string {
  const byWidth = new Map<number, string>()
  for (const derivative of derivatives) {
    if (derivative?.urlPath && derivative.width) {
      byWidth.set(derivative.width, toPath(derivative.urlPath))
    }
  }
  return [...byWidth]
    .sort(([a], [b]) => a - b)
    .map(([width, path]) => `${path} ${width}w`)
    .join(', ')
}

export function groupByTier<T extends { tier?: string | null }>(
  items: T[],
): Record<string, T[]> {
  const groups: Record<string, T[]> = {}
  for (const item of items) {
    if (item.tier) {
      groups[item.tier] = [...(groups[item.tier] ?? []), item]
    }
  }
  return groups
}

/** Splits a heading around the first occurrence of a word to highlight. */
export function splitHighlight(text: string, word: string) {
  const index = word ? text.indexOf(word) : -1
  if (index < 0) {
    return null
  }
  return {
    before: text.slice(0, index),
    highlight: word,
    after: text.slice(index + word.length),
  }
}
