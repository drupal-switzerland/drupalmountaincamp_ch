// @vitest-environment node
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { brand, colors, heroTones } from '../../tailwind.config'
import {
  RIDGE_DEEPEST_VALLEY,
  RIDGE_NARROW_VW,
  RIDGE_OUTLINE,
  RIDGE_SIZE,
  RIDGE_STROKE_WIDTH,
} from '../helpers/ridge'
import { SCREENS } from '../tailwind/screens'
import {
  SKY_HANDOVER_FROM,
  SKY_LEAD_END,
  SKY_REACHED_AT,
  SKY_TEXT_MAX_OPACITY,
  heroSkyFallbackGradient,
  heroSkyGradient,
  heroSkyProperties,
  homeHorizonFallbackGradient,
  homeHorizonGradient,
  homeRiseFallbackGradient,
  homeRiseGradient,
  horizonBlueOpacity,
  horizonSkyShare,
  skyBlueOpacity,
  skyHandoverShare,
  skySkyShare,
} from '../helpers/heroSky'

const STEP = 1 / 2000
const positions = Array.from({ length: 2001 }, (_, i) => i * STEP)
type Curve = (x: number) => number
const slope = (f: Curve, x: number, step = STEP) =>
  (f(x + step) - f(x - step)) / (2 * step)
const maxSlopeChange = (f: Curve, step: number) =>
  Math.max(
    ...positions
      .slice(4, -4)
      .map((x) =>
        Math.abs(slope(f, x + step, step) - slope(f, x - step, step)),
      ),
  )
// A jump in slope is what the eye reads as a line across the hero. On a smooth
// curve the slope changes half as much over half the distance; across a kink
// it changes by the same amount however close the two points are.
const KINK_RATIO = 0.6
const hasNoKink = (f: Curve) =>
  maxSlopeChange(f, STEP / 2) < KINK_RATIO * maxSlopeChange(f, STEP)

const AA_TEXT = 4.5
const AAA_TEXT = 7
const AA_NON_TEXT = 3
const WHITE = '#FFFFFF'

function relativeLuminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

function contrast(a: string, b: string): number {
  const [light, dark] = [relativeLuminance(a), relativeLuminance(b)].sort(
    (x, y) => y - x,
  )
  return (light! + 0.05) / (dark! + 0.05)
}

const stopPositions = (gradient: string, unit: RegExp) =>
  [...gradient.matchAll(unit)].map((m) => Number(m[1]))

describe('kink check', () => {
  it('catches a curve made of two straight pieces', () => {
    expect(hasNoKink((x) => Math.max(0, x - 0.5013))).toBe(false)
  })
})

describe('shared horizon eases', () => {
  it.each([
    ['blue opacity', horizonBlueOpacity],
    ['sky share', horizonSkyShare],
  ])('%s runs from 0 to 1, only upwards, without a kink', (_name, ease) => {
    expect(ease(0)).toBe(0)
    expect(ease(1)).toBe(1)
    expect(ease(-1)).toBe(0)
    expect(ease(2)).toBe(1)
    for (let i = 1; i < positions.length; i++) {
      expect(ease(positions[i]!)).toBeGreaterThanOrEqual(
        ease(positions[i - 1]!),
      )
    }
    expect(hasNoKink(ease)).toBe(true)
  })

  it('starts the sky without slope, so it can begin right under the text', () => {
    expect(Math.abs(slope(horizonSkyShare, STEP))).toBeLessThan(0.01)
  })
})

describe('inner-page sky curve', () => {
  it('starts clear and ends as the opaque handover colour', () => {
    expect(skyBlueOpacity(0)).toBe(0)
    expect(skySkyShare(0)).toBe(0)
    expect(skyHandoverShare(0)).toBe(0)
    expect(skyBlueOpacity(1)).toBe(1)
    expect(skySkyShare(1)).toBe(1)
    expect(skyHandoverShare(1)).toBe(1)
  })

  it('keeps the blue behind the text at or below its limit, with no sky', () => {
    expect(skyBlueOpacity(SKY_LEAD_END)).toBeCloseTo(SKY_TEXT_MAX_OPACITY, 4)
    positions
      .filter((position) => position <= SKY_LEAD_END)
      .forEach((position) => {
        expect(skyBlueOpacity(position)).toBeLessThanOrEqual(
          SKY_TEXT_MAX_OPACITY + 1e-6,
        )
        expect(skySkyShare(position)).toBe(0)
        expect(skyHandoverShare(position)).toBe(0)
      })
  })

  it('only ever gets lighter on the way down', () => {
    for (let i = 1; i < positions.length; i++) {
      for (const curve of [skyBlueOpacity, skySkyShare, skyHandoverShare]) {
        expect(curve(positions[i]!)).toBeGreaterThanOrEqual(
          curve(positions[i - 1]!),
        )
      }
    }
  })

  it('has no jump in slope anywhere, including where the lead ends', () => {
    expect(hasNoKink(skyBlueOpacity)).toBe(true)
    expect(hasNoKink(skySkyShare)).toBe(true)
    expect(hasNoKink(skyHandoverShare)).toBe(true)
    expect(Math.abs(slope(skySkyShare, SKY_LEAD_END))).toBeLessThan(0.01)
  })

  it('starts the handover before the sky is complete, so no band of plain sky rests between them', () => {
    expect(SKY_HANDOVER_FROM).toBeLessThan(SKY_REACHED_AT)
  })
})

describe('heroSkyGradient', () => {
  const gradient = heroSkyGradient()
  const stops = [
    ...gradient.matchAll(
      /calc\(var\(--page-hero-sky-height\) \* (\d\.\d{4})\)/g,
    ),
  ].map((m) => Number(m[1]))

  it('is one oklch gradient from the handover colour up to clear blue', () => {
    expect(gradient.startsWith('linear-gradient(to top in oklch, ')).toBe(true)
    expect(
      gradient.startsWith(
        'linear-gradient(to top in oklch, color-mix(in oklch, var(--sky-to) 100.0%, ',
      ),
    ).toBe(true)
    expect(gradient).toContain('var(--sky-mid)')
    expect(
      gradient.endsWith(
        'var(--sky-from) 0.0%, transparent) calc(var(--page-hero-sky-height) * 1.0000))',
      ),
    ).toBe(true)
  })

  // A sized, bottom-anchored tile taller than a hero of fractional height
  // stops short of the last pixel row and lets the navy show as a line.
  it('measures every stop up from the bottom edge instead of sizing a tile', () => {
    expect(gradient).not.toMatch(/\d\.\d\d%/)
    expect(stops.length).toBeGreaterThan(20)
    expect(stops[0]).toBe(0)
  })

  it('lists its stops in rising order with one at the end of the lead', () => {
    expect([...stops].sort((a, b) => a - b)).toEqual(stops)
    expect(stops).toContain(Number((1 - SKY_LEAD_END).toFixed(4)))
  })
})

describe('homepage horizon', () => {
  const rise = homeRiseGradient()
  const horizon = homeHorizonGradient()
  const LENGTH = /\* (\d\.\d{4})\)(?:,|\)$)/g

  it('rises from clear to full blue over --home-hero-rise', () => {
    expect(rise).toContain(
      'color-mix(in oklch, var(--sky-from) 0.0%, transparent) calc(var(--home-hero-rise) * 0.0000)',
    )
    expect(
      rise.endsWith(
        'color-mix(in oklch, var(--sky-from) 100.0%, transparent) calc(var(--home-hero-rise) * 1.0000))',
      ),
    ).toBe(true)
    expect(rise).not.toContain('--sky-mid')
  })

  // The horizon layer starts below the buttons (HomeHero's
  // --home-hero-horizon), so above it the text has blue at most.
  it('has no sky at the top of the zone below the text and plain sky at the valley', () => {
    expect(horizon).toContain(
      'color-mix(in oklch, var(--sky-mid) 0.0%, transparent) calc((var(--home-hero-horizon) - var(--home-hero-valley)) * 0.0000)',
    )
    expect(
      horizon.endsWith(
        'color-mix(in oklch, var(--sky-mid) 100.0%, transparent) calc((var(--home-hero-horizon) - var(--home-hero-valley)) * 1.0000))',
      ),
    ).toBe(true)
    expect(horizon).not.toContain('--sky-from')
  })

  it.each([
    ['rise', rise],
    ['horizon', horizon],
  ])('lists the %s stops in rising order', (_name, gradient) => {
    const stops = stopPositions(gradient, LENGTH)

    expect(stops.length).toBeGreaterThan(20)
    expect([...stops].sort((a, b) => a - b)).toEqual(stops)
  })

  it('reaches plain sky at the deepest valley of the ridge', () => {
    const ys = [...RIDGE_OUTLINE.matchAll(/[ML](-?\d+) (\d+)/g)]
      .map((m) => [Number(m[1]), Number(m[2])] as const)
      .filter(
        ([x, y]) => x >= 0 && x <= RIDGE_SIZE.width && y <= RIDGE_SIZE.height,
      )
      .map(([, y]) => y)

    expect(Math.max(...ys)).toBe(RIDGE_DEEPEST_VALLEY)
    // 109 of the drawing's 1920 units above its bottom edge.
    expect(PROPERTIES['.home-hero']['--home-hero-valley']).toBe('5.68vw')
  })
})

const COLOURS = { from: brand.blue, mid: brand.sky }
const HOME_COLOURS = { from: brand.blue, mid: heroTones.horizon }
const PROPERTIES = heroSkyProperties(COLOURS, HOME_COLOURS)
const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8')
const BRAND_CSS = read('app/assets/css/components/brand.css')
const CK_CONTENT_CSS = read('app/assets/css/components/ck-content.css')
const PAGE_HERO = read('app/components/PageHero/index.vue')
const HOME_HERO = read('app/components/HomeHero/index.vue')
const TAILWIND_CONFIG = read('tailwind.config.ts')
const STYLES = [BRAND_CSS, PAGE_HERO].join('\n')

describe('fallback gradients without oklch', () => {
  it.each([
    ['inner page', heroSkyFallbackGradient(COLOURS)],
    ['homepage rise', homeRiseFallbackGradient(HOME_COLOURS)],
    ['homepage horizon', homeHorizonFallbackGradient(HOME_COLOURS)],
  ])('%s uses only syntax old browsers know', (_name, gradient) => {
    expect(gradient).not.toContain('oklch')
    expect(gradient).not.toContain('color-mix')
    expect(gradient).not.toContain('rgb')
    expect(gradient).toMatch(/^linear-gradient\(to (top|bottom), /)
  })

  it('inner page: handover colour at the edge, blue at its limit where the lead ends, clear at the top', () => {
    const gradient = heroSkyFallbackGradient(COLOURS)

    expect(gradient).toContain(
      'linear-gradient(to top, var(--sky-to) calc(var(--page-hero-sky-height) * 0.0000), #009CDE ',
    )
    expect(gradient).toContain(
      `#006AA9B3 calc(var(--page-hero-sky-height) * ${(1 - SKY_LEAD_END).toFixed(4)})`,
    )
    expect(
      gradient.endsWith(
        '#006AA900 calc(var(--page-hero-sky-height) * 1.0000))',
      ),
    ).toBe(true)
  })

  it('homepage: the same ends as the oklch layers', () => {
    const rise = homeRiseFallbackGradient(HOME_COLOURS)
    const horizon = homeHorizonFallbackGradient(HOME_COLOURS)

    expect(rise).toContain('#006AA900 calc(var(--home-hero-rise) * 0.0000)')
    expect(
      rise.endsWith('#006AA9FF calc(var(--home-hero-rise) * 1.0000))'),
    ).toBe(true)
    expect(horizon).toContain('#0077B800 calc(')
    expect(
      horizon.endsWith(
        '#0077B8FF calc((var(--home-hero-horizon) - var(--home-hero-valley)) * 1.0000))',
      ),
    ).toBe(true)
  })
})

describe('custom properties between tailwind.config and the stylesheets', () => {
  const emitted = Object.values(PROPERTIES).flatMap((block) =>
    Object.keys(block),
  )
  const values = Object.values(PROPERTIES)
    .flatMap((block) => Object.values(block))
    .join(' ')
  const referenced = [...new Set(values.match(/var\((--[a-z-]+)\)/g))].map(
    (reference) => reference.slice(4, -1),
  )

  it('writes them through the plugin', () => {
    expect(TAILWIND_CONFIG).toMatch(
      /heroSkyProperties\(\s*\{ from: brand\.blue, mid: brand\.sky \},\s*\{ from: brand\.blue, mid: heroTones\.horizon \},\s*\)/,
    )
  })

  it.each(emitted)('%s is read by a stylesheet or a gradient', (name) => {
    expect(`${STYLES} ${values}`).toContain(`var(${name})`)
  })

  it.each(referenced)('%s, used inside a gradient, is declared', (name) => {
    expect(emitted.includes(name) || STYLES.includes(`${name}:`)).toBe(true)
  })

  it("declares each hero's properties on the class the stylesheets style", () => {
    expect(Object.keys(PROPERTIES)).toEqual(['.page-hero', '.home-hero'])
    expect(PAGE_HERO).toContain('.page-hero {')
    expect(BRAND_CSS).toContain('.home-hero {')
  })

  it('uses the oklch gradients only where they are supported', () => {
    const supports =
      /@supports \(background: linear-gradient\(in oklch, #000, #fff\)\) \{([\s\S]*?)\n {0,2}\}\n/g
    const guarded = [...STYLES.matchAll(supports)].map((m) => m[1]).join('\n')
    const unguarded = STYLES.replace(supports, '')

    for (const name of [
      '--page-hero-sky',
      '--home-hero-rise-sky',
      '--home-hero-horizon-sky',
    ]) {
      expect(guarded).toContain(`var(${name})`)
      expect(unguarded).not.toContain(`var(${name})`)
      expect(unguarded).toContain(`var(${name}-fallback)`)
    }
  })
})

// The colour a rule or element really gets, read from the source, so a change
// to the stylesheet or the template fails here.
const TEXT_COLOURS: Record<string, string> = {
  'text-white': WHITE,
  'text-primary-100': colors.primary[100],
  'text-primary-200': colors.primary[200],
  'text-primary-300': colors.primary[300],
  'text-primary-400': colors.primary[400],
  'text-primary-500': colors.primary[500],
}

function textColourAfter(source: string, anchor: string): string {
  const from = source.indexOf(anchor)
  expect(from, `"${anchor}" not found`).toBeGreaterThanOrEqual(0)
  const match = source
    .slice(from + anchor.length)
    .match(/\btext-(?:white|primary-\d+)\b/)
  expect(match, `no text colour after "${anchor}"`).not.toBeNull()
  return TEXT_COLOURS[match![0]]!
}

function themeColour(source: string, anchor: string): string {
  const from = source.indexOf(anchor)
  expect(from, `"${anchor}" not found`).toBeGreaterThanOrEqual(0)
  const match = source.slice(from).match(/theme\(colors\.brand\.(\w+)\)/)
  expect(match, `no brand colour after "${anchor}"`).not.toBeNull()
  return colors.brand[match![1] as keyof typeof colors.brand]
}

describe('homepage hero text on what the layers put behind it', () => {
  const heroBase = themeColour(
    BRAND_CSS,
    '    background: linear-gradient(\n        theme(colors.brand.navy)',
  )
  const riseColour = themeColour(BRAND_CSS, '  .home-hero {\n    --sky-from:')
  const skyColour = themeColour(BRAND_CSS, '    --sky-mid:')
  const year = textColourAfter(HOME_HERO, 'v-if="titleParts.year"')
  const badge = textColourAfter(HOME_HERO, '<p class="text-xl')
  const highlight = textColourAfter(
    BRAND_CSS,
    '.on-dark\n    .ck-content.home-hero-lead\n    .highlight:not(',
  )
  const leadLink = textColourAfter(CK_CONTENT_CSS, '      a:not(.button):not(')
  const outlineButton = textColourAfter(
    CK_CONTENT_CSS,
    '      a.button.is-outline:not(',
  )

  it('reads the colours the hero really uses', () => {
    expect(heroBase).toBe(brand.navy)
    expect(riseColour).toBe(brand.blue)
    expect(skyColour).toBe(heroTones.horizon)
    expect(HOME_HERO).toMatch(/class="on-dark home-hero\b/)
  })

  // Navy behind the badge and title; up to full blue behind the lead and
  // buttons; sky only below them, where the buttons' focus ring ends.
  it.each([
    ['year in the title on the hero base', year, heroBase, AAA_TEXT],
    ['badge on the hero base', badge, heroBase, AAA_TEXT],
    ['lead text on the full rise', WHITE, riseColour, AA_TEXT],
    ['highlight in the lead on the full rise', highlight, riseColour, AA_TEXT],
    ['highlight in the lead on the hero base', highlight, heroBase, AA_TEXT],
    ['link in the lead on the full rise', leadLink, riseColour, AA_TEXT],
    [
      'outline button label on the full rise',
      outlineButton,
      riseColour,
      AA_TEXT,
    ],
    [
      'outline button border on the full rise',
      outlineButton,
      riseColour,
      AA_NON_TEXT,
    ],
    ['focus ring on the sky', WHITE, skyColour, AA_NON_TEXT],
  ])('%s has enough contrast', (_label, foreground, background, min) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(min)
  })

  it('draws the focus ring on dark sections in white', () => {
    expect(BRAND_CSS).toMatch(
      /\.on-dark :focus-visible \{\s*outline-color: theme\(colors\.white\);/,
    )
  })

  it('rejects the year on the blue the layers keep away from it', () => {
    expect(contrast(year, riseColour)).toBeLessThan(AA_TEXT)
  })

  it('keeps the sky clear of the buttons by their focus ring', () => {
    expect(BRAND_CSS).toMatch(
      /--home-hero-clearance: calc\(\s*var\(--focus-ring-width\) \+ var\(--focus-ring-offset\) \+\s*var\(--home-hero-scrollbar-slack\)\s*\);/,
    )
    expect(BRAND_CSS).toMatch(/outline: var\(--focus-ring-width\) solid/)
    expect(BRAND_CSS).toMatch(/outline-offset: var\(--focus-ring-offset\);/)
  })
})

describe('hero bottom edge at fractional device pixel ratios', () => {
  it('ends the dark base above the edge and backs the edge row with the next colour', () => {
    expect(PAGE_HERO).toMatch(
      /\.brand-hero\.page-hero \{[^}]*?\sbackground: var\(--brand-hero-gradient\) top \/ 100%\s*calc\(100% - var\(--page-hero-edge\)\) no-repeat var\(--page-hero-edge-colour\);\s*box-shadow: 0 var\(--page-hero-backdrop\) 0 var\(--page-hero-edge-colour\);/,
    )
    expect(PAGE_HERO).toContain(
      '--page-hero-edge-colour: theme(colors.brand.ice);',
    )
    expect(BRAND_CSS).toMatch(
      /top \/ 100% calc\(100% - var\(--home-hero-edge\)\) no-repeat\s*theme\(colors\.brand\.ice\);\s*box-shadow: 0 var\(--home-hero-backdrop\) 0 theme\(colors\.brand\.ice\);/,
    )
  })
})

describe('inner-page hero layout', () => {
  // Centred column: an unstretched breadcrumb grows to its trail's width,
  // overflows both edges and can no longer scroll to its end.
  it('stretches the breadcrumb to the column', () => {
    expect(PAGE_HERO).toMatch(/<Breadcrumb\s+class="self-stretch"/)
  })
})

describe('inner-page hero lead links and buttons', () => {
  const riseColour = brand.blue
  const heroBase = brand.navy
  const filled = textColourAfter(
    PAGE_HERO,
    '.page-hero-lead a.button {\n  @apply no-underline;',
  )
  const outline = textColourAfter(PAGE_HERO, '  &.is-outline {')

  it('underlines plain links but not buttons', () => {
    expect(PAGE_HERO).toMatch(
      /\.page-hero-lead a:not\(\.button\) \{\s*@apply text-white underline/,
    )
    expect(PAGE_HERO).toMatch(
      /\.page-hero-lead a\.button \{\s*@apply no-underline;/,
    )
  })

  it.each([
    ['filled button label on white', filled, WHITE],
    ['outline button label on the full rise', outline, riseColour],
    ['outline button label on the hero base', outline, heroBase],
  ])('%s meets WCAG AA', (_label, foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(AA_TEXT)
  })

  it('fills the filled button white', () => {
    expect(PAGE_HERO).toMatch(
      /&\.is-filled \{\s*@apply border-white bg-white text-primary-500/,
    )
  })
})

describe('inner-page ridge', () => {
  const RIDGE = read('app/components/BrandRidge/index.vue')

  it('stands at the bottom of every inner-page hero', () => {
    expect(PAGE_HERO).toContain('<BrandRidge mirrored cropped')
    expect(PAGE_HERO).toMatch(
      /\.page-hero-ridge \{\s*@apply absolute inset-x-0 bottom-0;/,
    )
    // No band below the hero switches the ridge off.
    expect(PAGE_HERO).not.toMatch(/navy-band|week-band|news-band|theme-band/)
  })

  // Below md the zone below the lead is as tall as the cropped ridge. From
  // md it is shorter, so the ridge reaches up beside the lead.
  const RAISE_PREFIX =
    '--page-hero-fade: calc(var(--ridge-height-narrow) - min('
  const RAISE_AT = PAGE_HERO.indexOf(RAISE_PREFIX)
  const RAISE =
    RAISE_AT < 0
      ? null
      : PAGE_HERO.slice(RAISE_AT + RAISE_PREFIX.length).match(
          /^(\d+)vw, (\d+)rem\)\);/,
        )
  const RIDGE_VW = RIDGE_NARROW_VW / 100

  it('sizes the zone below the lead to the cropped ridge', () => {
    expect(PAGE_HERO).toContain('--page-hero-fade: var(--ridge-height-narrow);')
    expect(RAISE).not.toBeNull()
    // Inside the md block, before lg.
    const at = RAISE_AT
    expect(PAGE_HERO.lastIndexOf('@screen', at)).toBe(
      PAGE_HERO.lastIndexOf('@screen md {', at),
    )
    expect(PAGE_HERO.match(/--page-hero-fade:/g)).toHaveLength(2)
    expect(RIDGE).toContain(
      "return [{ ...narrow, class: 'block h-[var(--ridge-height-narrow)]' }]",
    )
  })

  // The cropped ridge fills the width ("slice"), so a drawing unit is
  // width / 1920 px and its bottom edge is the hero's. It is mirrored.
  // The lead is the widest last line of the text (max-w-2xl); the space
  // between it and the zone is the text column's bottom padding.
  const LEAD_WIDTH = 672
  const LEAD_GAP = 8
  const BOTTOM_PADDING = 40
  const REM = 16
  const raisePx = (width: number) =>
    Math.min(
      (Number(RAISE?.[1] ?? 0) / 100) * width,
      Number(RAISE?.[2] ?? 0) * REM,
    )

  const outline = [...RIDGE_OUTLINE.matchAll(/[ML](-?\d+) (\d+)/g)]
    .map((m) => [RIDGE_SIZE.width - Number(m[1]), Number(m[2])] as const)
    .sort((a, b) => a[0] - b[0])
  const ridgeYAt = (x: number) => {
    for (let i = 0; i < outline.length - 1; i++) {
      const [x0, y0] = outline[i]!
      const [x1, y1] = outline[i + 1]!
      if (x >= x0 && x <= x1) {
        return x1 === x0
          ? Math.min(y0, y1)
          : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
      }
    }
    return RIDGE_SIZE.height
  }
  const ridgeHeightUnderLead = (width: number) => {
    const scale = width / RIDGE_SIZE.width
    let top: number = RIDGE_SIZE.height
    for (let x = (width - LEAD_WIDTH) / 2; x <= (width + LEAD_WIDTH) / 2; x++) {
      top = Math.min(top, ridgeYAt(x / scale))
    }
    return (RIDGE_SIZE.height - top + RIDGE_STROKE_WIDTH / 2) * scale
  }
  const roomUnderLead = (width: number) =>
    RIDGE_VW * width - raisePx(width) + BOTTOM_PADDING - LEAD_GAP

  // A hero shorter than its sky, or much wider than tall, must still start
  // in the header's navy.
  it('starts in plain navy at the top edge whatever the hero height', () => {
    expect(PAGE_HERO).toMatch(
      /--page-hero-sky-height: min\(\s*calc\(var\(--page-hero-zone\) \* \(1 \+ var\(--page-hero-rise\)\)\),\s*100%\s*\);/,
    )
    expect(PAGE_HERO).toMatch(
      /--brand-hero-gradient: linear-gradient\(\s*theme\(colors\.brand\.navy\),\s*theme\(colors\.brand\.navy\)\s*\);/,
    )
  })

  it('uses the padding classes the test assumes', () => {
    expect(PAGE_HERO).toContain('class="grid-container my-0 pb-10 pt-8"')
    expect(PAGE_HERO).not.toMatch(/\b(md|lg):p[bty]-/)
    expect(PAGE_HERO.match(/--page-hero-pad:[^;]*;/g)).toEqual([
      '--page-hero-pad: theme(spacing.10);',
    ])
  })

  it.each([SCREENS.md, 1100, SCREENS.lg, 1366, 1440, 1680, 1920, 2560, 3840])(
    'keeps the raised ridge below the lead at %ipx',
    (width) => {
      expect(ridgeHeightUnderLead(width)).toBeLessThan(roomUnderLead(width))
    },
  )

  // Why the raise starts at md: one step narrower it would reach the lead.
  it('would reach the lead at sm if raised there', () => {
    expect(ridgeHeightUnderLead(SCREENS.sm)).toBeGreaterThan(
      roomUnderLead(SCREENS.sm),
    )
  })

  it('starts the blocks below in the ridge colour', () => {
    expect(BRAND_CSS).toMatch(
      /\.snow-blocks \{[^}]*background: linear-gradient\(\s*theme\(colors\.brand\.ice\) 0 18%,/,
    )
  })
})
