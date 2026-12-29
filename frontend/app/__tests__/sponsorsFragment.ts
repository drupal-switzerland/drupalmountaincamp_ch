import { describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import SponsorsFragment from '../components/Paragraph/BlokkliFragment/Sponsors/index.vue'
import {
  LOGO_BOXES,
  PLATINUM_SPOTS,
  SPONSORSHIP_PATH,
} from '../helpers/sponsors'

const { tiers } = vi.hoisted(() => ({
  tiers: { value: {} as Record<string, unknown[]> },
}))

mockNuxtImport('useCurrentSponsors', () => async () => ({
  currentByTier: tiers,
}))
mockNuxtImport('useEasyTexts', () => () => ({
  $texts: (key: string) => key,
}))

const OPEN_SPOT = 'sponsors.openSpot'

function sponsor(index: number) {
  return {
    uuid: `sponsor-${index}`,
    title: `Sponsor ${index}`,
    link: { uri: { path: `https://sponsor-${index}.example` } },
  }
}

function mountWithPlatinum(count: number) {
  tiers.value = {
    platinum: Array.from({ length: count }, (_, index) => sponsor(index)),
    gold: [sponsor(99)],
  }
  return mountSuspended(SponsorsFragment)
}

describe('sponsors fragment', () => {
  it('links to the sponsorship page and has no list without platinum sponsors', async () => {
    const wrapper = await mountWithPlatinum(0)

    expect(wrapper.get('a.button').attributes('href')).toBe(SPONSORSHIP_PATH)
    expect(wrapper.find('ul').exists()).toBe(false)
    expect(wrapper.text()).not.toContain(OPEN_SPOT)
  })

  it('fills the spots that are not sold with links to the sponsorship page', async () => {
    const wrapper = await mountWithPlatinum(1)
    const spots = wrapper
      .findAll('li a')
      .filter((link) => link.text() === OPEN_SPOT)

    expect(wrapper.findAll('li')).toHaveLength(PLATINUM_SPOTS)
    expect(spots).toHaveLength(PLATINUM_SPOTS - 1)
    expect(spots[0]!.attributes('href')).toBe(SPONSORSHIP_PATH)
  })

  it('gives a sponsor tile the height of an open spot', async () => {
    const wrapper = await mountWithPlatinum(1)
    const spot = wrapper.findAll('li a').find((a) => a.text() === OPEN_SPOT)!

    expect(spot.classes()).toContain(`h-[${LOGO_BOXES.card.height}px]`)
    expect(
      wrapper.get('a[href="https://sponsor-0.example"]').attributes('style'),
    ).toContain(`height: var(--tile-height, ${LOGO_BOXES.card.height}px)`)
  })

  it('shows only platinum sponsors', async () => {
    const wrapper = await mountWithPlatinum(1)
    const links = wrapper.findAll('li a').map((link) => link.attributes('href'))

    expect(links).toContain('https://sponsor-0.example')
    expect(links).not.toContain('https://sponsor-99.example')
  })

  it('thanks the sponsors once every spot is sold', async () => {
    const open = await mountWithPlatinum(PLATINUM_SPOTS - 1)
    expect(open.get('h2').text()).toBe('sponsors.title')

    const soldOut = await mountWithPlatinum(PLATINUM_SPOTS)
    expect(soldOut.get('h2').text()).toBe('sponsors.titleThanks')
    expect(soldOut.text()).not.toContain(OPEN_SPOT)
  })

  it('names the section and the list by their headings', async () => {
    const wrapper = await mountWithPlatinum(1)
    const sectionHeading = wrapper.get('h2').attributes('id')
    const listHeading = wrapper.get('h3').attributes('id')

    expect(sectionHeading).toBeTruthy()
    expect(listHeading).toBeTruthy()
    expect(wrapper.get('section').attributes('aria-labelledby')).toBe(
      sectionHeading,
    )
    expect(wrapper.get('ul').attributes('aria-labelledby')).toBe(listHeading)
  })
})
