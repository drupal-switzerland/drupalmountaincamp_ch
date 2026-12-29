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

  it('gives each tier its own row, with fewer and larger tiles further up', async () => {
    const wrapper = await mountSuspended(PageFooter)
    const rows = wrapper.findAll('.sponsor-row')

    expect(rows.map((row) => row.classes())).toEqual(
      TIERS.map((tier) => ['sponsor-row', `is-${tier}`]),
    )
    expect(rows.map((row) => row.attributes('style'))).toEqual([
      '--per-row: 2;',
      '--per-row: 2;',
      '--per-row: 3;',
      '--per-row: 4;',
    ])
    expect(rows.map((row) => row.get('a').attributes('style'))).toEqual(
      [176, 160, 112, 112].map(
        (height) => `height: var(--tile-height, ${height}px);`,
      ),
    )
  })
})
