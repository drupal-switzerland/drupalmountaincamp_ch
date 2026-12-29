import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import LatestNews from '../components/Paragraph/BlokkliFragment/LatestNews/index.vue'
import Card from '../components/Node/PressRelease/Card/index.vue'
import { sizesProblems } from './support/sizes'

const CARD_SIZES =
  '(min-width: 1380px) 412px, (min-width: 1280px) calc((100vw - 144px) / 3), (min-width: 1024px) calc((100vw - 96px) / 3), (min-width: 768px) calc((100vw - 64px) / 3), 70vw'

// The app itself queries Drupal while it starts (init data, the user), before
// any test has said what Drupal answers.
const { query } = vi.hoisted(() => ({
  query: vi.fn(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async (..._args: any[]): Promise<any> => ({ data: {} }),
  ),
}))

mockNuxtImport('useGraphqlQuery', () => query)
mockNuxtImport('useEasyTexts', () => () => ({
  $texts: (_key: string, fallback: string) => fallback,
}))

function article(index: number) {
  return {
    uuid: `uuid-${index}`,
    title: `Article ${index}`,
    url: { path: `/news/article-${index}` },
    image: {
      image: {
        large: {
          urlPath: `/sites/default/files/styles/large/${index}.webp`,
          width: 480,
          height: 270,
        },
        wide: {
          urlPath: `/sites/default/files/styles/wide/${index}.webp`,
          width: 1090,
          height: 613,
        },
      },
    },
  }
}

describe('homepage news cards', () => {
  beforeEach(() => {
    clearNuxtData()
    query.mockReset()
  })

  it('give every card image the width of a card in the grid', async () => {
    query.mockResolvedValue({
      data: { entityQuery: { items: [article(1), article(2), article(3)] } },
    })

    const wrapper = await mountSuspended(LatestNews)
    const sizes = wrapper.findAll('img').map((img) => img.attributes('sizes'))

    expect(sizes).toEqual([CARD_SIZES, CARD_SIZES, CARD_SIZES])
    expect(sizesProblems(CARD_SIZES)).toEqual([])
  })
})

describe('news card', () => {
  const withTeaser = {
    ...article(1),
    date: { formatted: '14. November 2026' },
    teaser: '<p>Teaser text</p>',
  }

  it('leaves out the teaser on the homepage', async () => {
    const plain = await mountSuspended(Card, {
      props: { ...withTeaser, isPlain: true },
    })
    expect(plain.text()).toContain('14. November 2026')
    expect(plain.text()).toContain('Article 1')
    expect(plain.text()).not.toContain('Teaser text')

    const full = await mountSuspended(Card, { props: withTeaser })
    expect(full.text()).toContain('Teaser text')
  })

  it('passes the sizes of the grid that holds it to its image', async () => {
    const wrapper = await mountSuspended(Card, {
      props: { ...article(1), imageSizes: '(min-width: 1024px) 50vw, 100vw' },
    })

    expect(wrapper.get('img').attributes('sizes')).toBe(
      '(min-width: 1024px) 50vw, 100vw',
    )
  })

  it('falls back to the image style when no grid gives it sizes', async () => {
    const wrapper = await mountSuspended(Card, { props: article(1) })

    expect(wrapper.get('img').attributes('sizes')).toBe(
      '(min-width: 728px) 728px, 100vw',
    )
  })
})
