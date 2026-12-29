// @vitest-environment node
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  RIDGE_DEEPEST_VALLEY,
  RIDGE_SIZE,
  RIDGE_STROKE_WIDTH,
} from '../helpers/ridge'

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8')
const TAILWIND_CSS = read('app/assets/css/tailwind.css')
const BRAND_CSS = read('app/assets/css/components/brand.css')
const PRINT_CSS = read('app/assets/css/components/print.css')
const LAYOUT = read('app/layouts/default.vue')
const EVENT_STRIP = read('app/components/PageHeader/EventStrip.vue')
const HOME_HERO = read('app/components/HomeHero/index.vue')
const PAGE_HERO = read('app/components/PageHero/index.vue')

const BAND = HOME_HERO.slice(
  HOME_HERO.indexOf("<!-- From md it sits on the ridge's snow"),
  HOME_HERO.indexOf('</section>'),
)

describe('hero heights', () => {
  it('measures the first screen below the sticky header, svh where supported', () => {
    expect(TAILWIND_CSS).toContain(
      '--first-screen: calc(100vh - var(--page-header-height));',
    )
    expect(TAILWIND_CSS).toMatch(
      /@supports \(height: 100svh\) \{\s*:root \{\s*--first-screen: calc\(100svh - var\(--page-header-height\)\);/,
    )
  })

  it('sizes the event strip with its height variable', () => {
    expect(EVENT_STRIP).toContain('h-[var(--event-strip-height)]')
    expect(EVENT_STRIP).not.toMatch(/(^|\s)(min-\[390px\]:)?h-1[02](\s|")/)
  })

  // Inner pages show content on the first screen; home keeps its full hero.
  it('keeps the inner hero as tall as its content', () => {
    expect(PAGE_HERO).not.toContain('min-height')
    expect(PAGE_HERO).not.toMatch(/\d(vh|svh|dvh|lvh)\b/)
    expect(PAGE_HERO).not.toContain('--first-screen')
    expect(PAGE_HERO).not.toMatch(/\b(min-)?h-(screen|\[|\d)/)
    expect(HOME_HERO).toContain('home-hero-screen')
  })

  // The strip is above every page but home, which has the homepage hero.
  it('shows the strip on inner pages and fills the first screen on home', () => {
    expect(LAYOUT).toContain(
      `<PageHeaderEventStrip v-if="route.name !== 'home'" />`,
    )
    expect(HOME_HERO).toContain('home-hero-screen')
    expect(BRAND_CSS).toMatch(
      /\.home-hero-screen \{\s*min-height: var\(--first-screen\);/,
    )
  })

  // Free space goes half above the badge, half below the lead, so the text
  // sits evenly between the header and the ridge on any screen height.
  it('splits the spare height evenly around the homepage text', () => {
    const classesBefore = (marker: string) => {
      const at = HOME_HERO.indexOf(marker)
      const start = HOME_HERO.lastIndexOf('class="', at)
      return HOME_HERO.slice(
        start + 7,
        HOME_HERO.indexOf('"', start + 7),
      ).split(/\s+/)
    }
    const top = classesBefore('<p class="text-xl')
    const below = classesBefore('<span class="home-hero-rise"')

    expect(top).toEqual(expect.arrayContaining(['grow', 'justify-end']))
    expect(below).toEqual(expect.arrayContaining(['grow', 'flex-col']))
    expect(HOME_HERO).toMatch(/class="home-hero-body[^"]*\bgrow\b/)
    expect(HOME_HERO).not.toContain('!mt-auto')
  })

  it('lets both heroes be as tall as their content on paper', () => {
    expect(PRINT_CSS).toMatch(
      /\.home-hero-screen,\s*\.page-hero \{\s*min-height: 0 !important;/,
    )
  })

  it('shows no plus marks in either hero', () => {
    expect(HOME_HERO).not.toContain('BrandSparkles')
    expect(PAGE_HERO).not.toContain('BrandSparkles')
  })
})

describe('edition band on the homepage ridge', () => {
  // The wide ridge shows the whole drawing at full width, so a drawing unit
  // is 100 / 1920 vw. The white outline reaches half its stroke below the
  // skyline.
  const strokeBottomVw =
    ((RIDGE_SIZE.height - RIDGE_DEEPEST_VALLEY - RIDGE_STROKE_WIDTH / 2) /
      RIDGE_SIZE.width) *
    100
  const MIN_GAP_VW = 1

  it('starts below the lowest ridge stroke, so no line crosses its text', () => {
    const overlap = BAND.match(/md:mt-\[-(\d+(?:\.\d+)?)vw\]/)

    expect(overlap).not.toBeNull()
    expect(Number(overlap![1]) + MIN_GAP_VW).toBeLessThanOrEqual(strokeBottomVw)
    expect(BAND).toContain('md:pt-0')
  })

  it('has no dividing lines', () => {
    expect(BAND).toContain('home-fact')
    expect(BAND).not.toMatch(/\bborder(-[a-z0-9]+)*\b/)
  })

  it('wraps its facts instead of cutting them when editors lengthen one', () => {
    expect(BAND).toContain('sm:flex-wrap')
    expect(BAND).not.toMatch(/\b(truncate|whitespace-nowrap|line-clamp-\d)\b/)
  })

  // The strip keeps the full venue; the band has a short one.
  // Regexes, because the easy-texts plugin rewrites $texts calls written as
  // strings in this file too.
  it('names the venue with its short text', () => {
    expect(HOME_HERO).toMatch(
      /\$texts\('edition\.venueShort', 'Davos Congress Centre'\)/,
    )
    expect(HOME_HERO).not.toMatch(/'edition\.venue'/)
    expect(EVENT_STRIP).toMatch(
      /\$texts\('edition\.venue', 'Davos Congress Centre, Switzerland'\)/,
    )
  })
})
