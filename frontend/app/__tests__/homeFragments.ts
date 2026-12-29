import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import AgenticCamp from '../components/Paragraph/BlokkliFragment/AgenticCamp/index.vue'
import Keynotes from '../components/Paragraph/BlokkliFragment/Keynotes/index.vue'
import { PAGE_FRAGMENTS } from '../composables/pageFragments'
import { SCENES } from '../helpers/agenticScene'
import { AGENTIC_URL } from '../helpers/mediaKit'
import { SPEAKERS_PATH } from '../helpers/navigation'
import { sizesProblems } from './support/sizes'

mockNuxtImport('useEasyTexts', () => () => ({
  $texts: (key: string) => key,
}))

const isPublicFile = (path: string) =>
  existsSync(join(process.cwd(), 'public', path))

describe('keynote section', () => {
  it('is named by its heading and links to all speakers', async () => {
    const wrapper = await mountSuspended(Keynotes)
    const heading = wrapper.get('h2')

    expect(wrapper.get('section').attributes('aria-labelledby')).toBe(
      heading.attributes('id'),
    )
    expect(wrapper.get('a').attributes('href')).toBe(SPEAKERS_PATH)
    expect(wrapper.findAll('h3').map((h3) => h3.text())).toEqual([
      'Lena Fuhrimann',
      'Dries Buytaert',
    ])
  })

  it('serves portraits that exist, in sizes a browser can read', async () => {
    const wrapper = await mountSuspended(Keynotes)
    const images = wrapper.findAll('img')

    expect(images).toHaveLength(2)
    for (const image of images) {
      const files = image
        .attributes('srcset')!
        .split(', ')
        .map((entry) => entry.split(' ')[0]!)
      expect([image.attributes('src')!, ...files].every(isPublicFile)).toBe(
        true,
      )
      expect(sizesProblems(image.attributes('sizes')!)).toEqual([])
      // The name next to it says who it is.
      expect(image.attributes('alt')).toBe('')
    }
  })
})

describe('Agentic Mountain Camp section', () => {
  it('is named by its heading and says that its link opens a new tab', async () => {
    const wrapper = await mountSuspended(AgenticCamp)
    const link = wrapper.get('a')

    expect(wrapper.get('section').attributes('aria-labelledby')).toBe(
      wrapper.get('h2').attributes('id'),
    )
    expect(link.attributes('href')).toBe(AGENTIC_URL)
    expect(link.attributes('target')).toBe('_blank')
    expect(link.text()).toContain('newTabHint')
  })

  it('hides its drawing from assistive technology', async () => {
    const wrapper = await mountSuspended(AgenticCamp)

    expect(wrapper.get('.agentic-scene').attributes('aria-hidden')).toBe('true')
  })

  it('draws figures from files that exist', () => {
    const figures = SCENES.flatMap((scene) => scene.figures)

    expect(figures.length).toBeGreaterThan(0)
    for (const { image } of figures) {
      expect(isPublicFile(`/images/home/${image}.webp`), image).toBe(true)
    }
  })
})

describe('homepage fragments', () => {
  it('are offered on the page content type', () => {
    expect(PAGE_FRAGMENTS).toEqual(
      expect.arrayContaining(['keynotes', 'agentic_camp']),
    )
  })
})
