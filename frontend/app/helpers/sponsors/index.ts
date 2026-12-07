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
  maxHeight: number
}

// Inner size of each tile (tile width minus its side padding). Logos take the
// full width and the tile grows to their height; maxHeight only sizes SVGs
// that Drupal stores without dimensions.
export const LOGO_BOXES = {
  // Homepage card in a 3-column grid.
  card: { maxWidth: 260, maxHeight: 100 },
  // Sponsors page pills (3px border, 32px side padding): 320, 250, 190 wide.
  pillPlatinum: { maxWidth: 250, maxHeight: 112 },
  pillLarge: { maxWidth: 180, maxHeight: 78 },
  pillSmall: { maxWidth: 120, maxHeight: 50 },
  // Footer tiles: 280, 240, 200, 160 wide.
  large: { maxWidth: 248, maxHeight: 72 },
  medium: { maxWidth: 208, maxHeight: 60 },
  standard: { maxWidth: 168, maxHeight: 44 },
  small: { maxWidth: 128, maxHeight: 34 },
} satisfies Record<string, LogoBox>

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
