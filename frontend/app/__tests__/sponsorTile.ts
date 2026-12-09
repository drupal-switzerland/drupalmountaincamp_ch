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

describe('SponsorTile logo', () => {
  it('carries its own width and height, so the ratio is known before load', async () => {
    const wrapper = await mountSuspended(SponsorTile, {
      props: { sponsor: sponsor(400, 173), box: LOGO_BOXES.standard },
    })
    const img = wrapper.get('img')

    expect(img.attributes('width')).toBe('400')
    expect(img.attributes('height')).toBe('173')
  })

  it('takes the full width of the tile, with the height from its shape', async () => {
    const wrapper = await mountSuspended(SponsorTile, {
      props: { sponsor: sponsor(400, 173), box: LOGO_BOXES.standard },
    })
    const style = wrapper.get('span[aria-hidden="true"]').attributes('style')

    expect(style).toContain('width: 100%')
    expect(style).toContain('aspect-ratio: 400 / 173')
    expect(style).toContain('max-width: 168px')
    expect(style).not.toContain('height')
    expect(wrapper.get('img').classes()).toContain('size-full')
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

  it('is midnight navy with the usual padding for midnight', async () => {
    const tile = (await mountWith('midnight')).get('a')
    expect(tile.classes()).toContain('bg-[#09132e]')
    expect(tile.classes()).toContain('px-4')
    expect(tile.classes()).not.toContain('bg-white')
  })
})
