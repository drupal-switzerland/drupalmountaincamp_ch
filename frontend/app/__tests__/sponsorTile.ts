import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import SponsorTile from '../components/SponsorTile/index.vue'
import { LOGO_BOXES } from '../helpers/sponsors'

function sponsor(width: number, height: number) {
  return {
    uuid: 'a',
    title: 'The DropTimes',
    link: { uri: { path: 'https://www.thedroptimes.com/' } },
    logo: {
      first: {
        entity: {
          image: { wide: { urlPath: '/images/logo.png', width, height } },
        },
      },
    },
  }
}

const svgSponsor = {
  ...sponsor(0, 0),
  logo: {
    first: { entity: { id: '1', svg: { first: { alt: 'The DropTimes' } } } },
  },
}

describe('SponsorTile logo', () => {
  it('carries its own width and height, so the ratio is known before load', async () => {
    const wrapper = await mountSuspended(SponsorTile, {
      props: { sponsor: sponsor(400, 173), box: LOGO_BOXES.standard },
    })
    const img = wrapper.get('img')

    expect(img.attributes('width')).toBe('400')
    expect(img.attributes('height')).toBe('173')
  })

  it.each([
    ['an image', sponsor(400, 173), 'img'],
    ['an SVG without dimensions', svgSponsor, 'svg'],
  ])('fits %s inside the tile', async (_name, item, element) => {
    const wrapper = await mountSuspended(SponsorTile, {
      props: { sponsor: item, box: LOGO_BOXES.standard },
    })
    const box = wrapper.get('span[aria-hidden="true"]')

    expect(box.classes()).toContain('size-full')
    expect(box.attributes('style')).toBe('max-width: 168px;')
    expect(box.get(element).classes()).toContain('size-full')
  })
})

describe('SponsorTile height', () => {
  it.each([
    ['flat', sponsor(594, 73)],
    ['tall', sponsor(100, 300)],
    ['SVG', svgSponsor],
  ])('is the same for a %s logo', async (_name, item) => {
    const wrapper = await mountSuspended(SponsorTile, {
      props: { sponsor: item, box: LOGO_BOXES.standard },
    })
    expect(wrapper.get('a').attributes('style')).toBe('height: 102px;')
  })

  it('can grow for a name without a logo', async () => {
    const wrapper = await mountSuspended(SponsorTile, {
      props: {
        sponsor: { ...sponsor(1, 1), logo: undefined },
        box: LOGO_BOXES.standard,
      },
    })
    expect(wrapper.get('a').attributes('style')).toBe('min-height: 102px;')
  })
})

describe('SponsorTile background', () => {
  const mountWith = (logoBackground?: string) =>
    mountSuspended(SponsorTile, {
      props: {
        sponsor: { ...sponsor(400, 173), logoBackground },
        box: LOGO_BOXES.standard,
      },
    })

  it.each([undefined, 'light', 'unknown'])('is white for %s', async (value) => {
    const tile = (await mountWith(value)).get('a')
    expect(tile.classes()).toContain('bg-white')
    expect(tile.classes()).not.toContain('bg-gray-900')
  })

  it('is charcoal only for dark', async () => {
    const tile = (await mountWith('dark')).get('a')
    expect(tile.classes()).toContain('bg-gray-900')
    expect(tile.classes()).not.toContain('bg-white')
  })

  it('keeps the sponsor name on a dark tile', async () => {
    const wrapper = await mountWith('dark')
    expect(wrapper.get('.sr-only').text()).toBe('The DropTimes')
  })

  it.each([
    ['footer', false, 900, 500, '184px', 'rounded-xl'],
    ['sponsors page', true, 900, 500, '184px', 'rounded-full'],
    ['footer, flat', false, 1000, 200, '200px', 'rounded-xl'],
  ])(
    'shows the logo itself without a tile for none (%s)',
    async (_name, pill, width, height, tileWidth, corners) => {
      const wrapper = await mountSuspended(SponsorTile, {
        props: {
          sponsor: { ...sponsor(width, height), logoBackground: 'none' },
          box: LOGO_BOXES.standard,
          pill,
        },
      })
      const tile = wrapper.get('a')
      expect(tile.classes()).toContain(corners)
      expect(tile.classes().join(' ')).not.toMatch(/bg-|border|p[xy]-/)
      expect(tile.attributes('style')).toContain(`width: ${tileWidth}`)
      expect(tile.attributes('style')).toContain(
        `aspect-ratio: ${width} / ${height}`,
      )
    },
  )

  it('keeps the white tile for a name without a logo, also for none', async () => {
    const wrapper = await mountSuspended(SponsorTile, {
      props: {
        sponsor: { ...sponsor(1, 1), logo: undefined, logoBackground: 'none' },
        box: LOGO_BOXES.standard,
      },
    })
    expect(wrapper.get('a').classes()).toContain('bg-white')
  })

  it('is midnight navy with the usual padding for midnight', async () => {
    const tile = (await mountWith('midnight')).get('a')
    expect(tile.classes()).toContain('bg-[#09132e]')
    expect(tile.classes()).toContain('px-4')
    expect(tile.classes()).not.toContain('bg-white')
  })
})
