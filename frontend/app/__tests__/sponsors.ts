// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  bareTileStyle,
  groupByTier,
  logoSrcset,
  splitHighlight,
  tilesPerRow,
} from '../helpers/sponsors'

describe('groupByTier', () => {
  it('groups items by tier and skips items without one', () => {
    const items = [
      { id: 1, tier: 'gold' },
      { id: 2, tier: 'platinum' },
      { id: 3, tier: 'gold' },
      { id: 4, tier: null },
    ]
    expect(groupByTier(items)).toEqual({
      gold: [items[0], items[2]],
      platinum: [items[1]],
    })
  })
})

describe('splitHighlight', () => {
  it('splits around the first occurrence of the word', () => {
    expect(splitHighlight('Put your brand on top of the world', 'top')).toEqual(
      {
        before: 'Put your brand on ',
        highlight: 'top',
        after: ' of the world',
      },
    )
  })

  it('returns null when the word is missing or empty', () => {
    expect(splitHighlight('Werden Sie Sponsor', 'top')).toBeNull()
    expect(splitHighlight('Put your brand on top', '')).toBeNull()
  })
})

describe('tilesPerRow', () => {
  const silver = { min: 3, max: 5 }

  it.each([
    [1, 3],
    [3, 3],
    [5, 5],
    [6, 3],
    [7, 4],
    [8, 4],
    [11, 4],
  ])('puts %i sponsors in rows of %i', (count, perRow) => {
    expect(tilesPerRow(count, silver)).toBe(perRow)
  })

  it('never puts more than the maximum in a row', () => {
    for (let count = 0; count <= 40; count++) {
      expect(tilesPerRow(count, silver)).toBeLessThanOrEqual(silver.max)
      expect(tilesPerRow(count, silver)).toBeGreaterThanOrEqual(silver.min)
    }
  })
})

describe('bareTileStyle', () => {
  it('follows the tile height, up to the width of the other tiles', () => {
    expect(bareTileStyle(232, 112, { width: 900, height: 500 })).toEqual({
      width: 'min(232px, calc(var(--tile-height, 112px) * 1.800))',
      maxWidth: '100%',
      aspectRatio: '900 / 500',
    })
  })

  it('fills the tile for a logo without a size', () => {
    expect(bareTileStyle(200, 100, null).width).toBe(
      'min(200px, calc(var(--tile-height, 100px) * 2.000))',
    )
  })
})

describe('logoSrcset', () => {
  const large = { urlPath: '/styles/large/logo.png.webp', width: 480 }
  const wide = { urlPath: '/styles/wide/logo.png.webp', width: 1090 }

  it('lists the derivatives smallest first with their widths', () => {
    expect(logoSrcset([wide, large])).toBe(
      '/styles/large/logo.png.webp 480w, /styles/wide/logo.png.webp 1090w',
    )
  })

  it('keeps one entry per width, for a source smaller than both styles', () => {
    const small = { urlPath: '/styles/large/small.png.webp', width: 66 }
    const same = { urlPath: '/styles/wide/small.png.webp', width: 66 }
    expect(logoSrcset([small, same])).toBe('/styles/wide/small.png.webp 66w')
  })

  it('skips missing derivatives', () => {
    expect(logoSrcset([null, undefined, { urlPath: null, width: 480 }])).toBe(
      '',
    )
    expect(logoSrcset([null, wide])).toBe('/styles/wide/logo.png.webp 1090w')
  })

  it('maps each URL through the given path function', () => {
    expect(
      logoSrcset(
        [{ urlPath: 'https://internal.example/a.png', width: 480 }],
        (url) => new URL(url).pathname,
      ),
    ).toBe('/a.png 480w')
  })
})
