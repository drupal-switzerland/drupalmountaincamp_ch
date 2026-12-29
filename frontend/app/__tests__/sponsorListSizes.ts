import { describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import SponsorList from '../components/Paragraph/SponsorList/index.vue'

const { LOGO } = vi.hoisted(() => ({
  LOGO: {
    first: {
      entity: { image: { wide: { urlPath: '/a.png', width: 2, height: 1 } } },
    },
  },
}))

const TIERS = ['platinum', 'gold', 'silver', 'bronze', 'hosting']

mockNuxtImport('useEasyTexts', () => () => ({
  $texts: (_key: string, fallback: string) => fallback,
}))

mockNuxtImport('useAllSponsors', () => async () => ({
  sponsors: ref(
    TIERS.map((tier) => ({
      uuid: tier,
      title: `Sponsor ${tier}`,
      tier,
      year: 2027,
      link: { uri: { path: `https://${tier}.example.org/` } },
      logo: LOGO,
    })),
  ),
}))

describe('sponsor list panels', () => {
  it('gives each tier a fixed size, smaller than the tier above, then the rest', async () => {
    const wrapper = await mountSuspended(SponsorList, { props: { year: 2027 } })
    const sizes = TIERS.map((tier) => {
      const tile = wrapper.find(`a[href="https://${tier}.example.org/"]`)
      return [
        tile.classes().find((c) => c.startsWith('w-[')),
        tile.attributes('style'),
      ]
    })
    expect(sizes).toEqual([
      ['w-[320px]', 'height: var(--tile-height, 160px);'],
      ['w-[280px]', 'height: var(--tile-height, 138px);'],
      ['w-[250px]', 'height: var(--tile-height, 124px);'],
      ['w-[190px]', 'height: var(--tile-height, 104px);'],
      ['w-[190px]', 'height: var(--tile-height, 104px);'],
    ])
  })

  it('ends each sellable tier with one open spot in the current year', async () => {
    const wrapper = await mountSuspended(SponsorList, { props: { year: 2027 } })
    // Texts are mocked away; the counts show which spots are left.
    const open = wrapper
      .findAll('a[href="/sponsorship"]')
      .map((a) => a.text().match(/\d+/g)?.join('/') ?? '')
    expect(open).toEqual(['2/3', '4/5', '7/8', '', ''])
  })

  it('shows no open spots or CTA for another year', async () => {
    const wrapper = await mountSuspended(SponsorList, { props: { year: 2026 } })
    expect(wrapper.findAll('a[href="/sponsorship"]')).toHaveLength(0)
  })
})
