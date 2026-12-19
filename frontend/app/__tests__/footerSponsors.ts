import { describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import PageFooter from '../components/PageFooter/index.vue'
import { SPONSOR_YEAR } from '../helpers/sponsors'

mockNuxtImport('useEasyTexts', () => () => ({
  $texts: (key: string) => key,
}))

mockNuxtImport('useInitData', () => async () => ref({ footerMenuLinks: [] }))

mockNuxtImport('useTicketsLink', () => async () => ref(null))

const { LOGO } = vi.hoisted(() => ({
  LOGO: {
    first: {
      entity: { image: { wide: { urlPath: '/a.png', width: 2, height: 1 } } },
    },
  },
}))

const TIERS = ['platinum', 'gold', 'silver', 'bronze']

mockNuxtImport('useCurrentSponsors', () => async () => ({
  currentByTier: ref(
    Object.fromEntries(
      ['platinum', 'gold', 'silver', 'bronze'].map((tier) => [
        tier,
        [
          {
            uuid: tier,
            title: `Sponsor ${tier}`,
            tier,
            year: SPONSOR_YEAR,
            link: { uri: { path: `https://${tier}.example.org/` } },
            logo: LOGO,
          },
        ],
      ]),
    ),
  ),
}))

describe('footer sponsors', () => {
  it('shows every paid tier in order, Bronze included', async () => {
    const wrapper = await mountSuspended(PageFooter)
    const headings = wrapper
      .findAll('h3')
      .map((h) => h.text())
      .filter((text) => text.startsWith('sponsors.'))
    expect(headings).toEqual(TIERS.map((tier) => `sponsors.${tier}`))
    expect(wrapper.text()).toContain('Sponsor bronze')
  })

  it('gives each tier a fixed size, smaller than the tier above', async () => {
    const wrapper = await mountSuspended(PageFooter)
    const sizes = TIERS.map((tier) => {
      const tile = wrapper.find(`a[href="https://${tier}.example.org/"]`)
      return [
        tile.classes().find((c) => c.startsWith('w-[')),
        tile.attributes('style'),
      ]
    })
    expect(sizes).toEqual([
      ['w-[280px]', 'height: 144px;'],
      ['w-[240px]', 'height: 124px;'],
      ['w-[200px]', 'height: 102px;'],
      ['w-[160px]', 'height: 96px;'],
    ])
  })
})
