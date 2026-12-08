import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import MediaKitPage from '../pages/media-kit/index.vue'
import {
  COLOURS,
  EMPTY_BACKGROUNDS,
  LOGOS,
  MEDIA_KIT_FILES_PATH,
  PICTURES,
  QR_CODES,
  SECTIONS,
  SPEAKERS,
  SPONSORS,
  type KitItem,
} from '../helpers/mediaKit'
import { brand } from '../../tailwind.config'

// The app itself queries Drupal while it starts (init data, the user).
const { query } = vi.hoisted(() => ({
  query: vi.fn(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async (..._args: any[]): Promise<any> => ({ data: {} }),
  ),
}))

mockNuxtImport('useGraphqlQuery', () => query)
mockNuxtImport('useEasyTexts', () => () => ({
  $texts: (key: string) => key,
}))

const Hero = defineComponent({
  props: { title: { type: String, default: '' } },
  setup: (props) => () => h('h1', props.title),
})

const PUBLIC_DIR = join(process.cwd(), 'public')
const PNG_SIGNATURE_LENGTH = 8
const PNG_WIDTH_OFFSET = 16
const PNG_HEIGHT_OFFSET = 20
const LABEL_SIZE = /^PNG, (\d+) x (\d+)$/

const ITEMS: KitItem[] = [
  ...LOGOS,
  ...PICTURES,
  ...SPEAKERS,
  ...SPONSORS,
  ...EMPTY_BACKGROUNDS,
  ...QR_CODES,
]
const FILES = ITEMS.flatMap((item) => item.files)

const publicPath = (file: string) =>
  join(PUBLIC_DIR, MEDIA_KIT_FILES_PATH, file)

function pngSize(file: string) {
  const data = readFileSync(publicPath(file))
  expect(data.subarray(1, 4).toString()).toBe('PNG')
  expect(data.length).toBeGreaterThan(PNG_SIGNATURE_LENGTH)
  return {
    width: data.readUInt32BE(PNG_WIDTH_OFFSET),
    height: data.readUInt32BE(PNG_HEIGHT_OFFSET),
  }
}

describe('Media kit files', () => {
  it.each(FILES)('$file is in the public folder', ({ file }) => {
    expect(existsSync(publicPath(file))).toBe(true)
  })

  it.each(FILES.filter(({ label }) => LABEL_SIZE.test(label)))(
    '$file has the size its link names',
    ({ file, label }) => {
      const [, width, height] = label.match(LABEL_SIZE) ?? []
      expect(pngSize(file)).toEqual({
        width: Number(width),
        height: Number(height),
      })
    },
  )

  it.each(ITEMS)('"$title" previews a file with alternative text', (item) => {
    expect(existsSync(publicPath(item.preview))).toBe(true)
    expect(item.alt.trim()).not.toBe('')
  })

  it('lists the colours of the style guide', () => {
    expect(COLOURS.map(({ hex }) => hex).sort()).toEqual(
      Object.values(brand)
        .map((hex) => hex.toUpperCase())
        .sort(),
    )
  })
})

describe('Media kit page', () => {
  const mountPage = () =>
    mountSuspended(MediaKitPage, {
      route: '/media-kit',
      global: { stubs: { PageHero: Hero } },
    })

  it('has one heading per section and a jump link to each', async () => {
    const page = await mountPage()
    for (const { id } of SECTIONS) {
      const section = page.find(`section#${id}`)
      expect(section.exists()).toBe(true)
      const labelledBy = section.attributes('aria-labelledby')
      expect(section.find(`h2#${labelledBy}`).exists()).toBe(true)
      expect(page.find(`nav a[href="#${id}"]`).exists()).toBe(true)
    }
    page.unmount()
  })

  it('offers every file as a download with a name of its own', async () => {
    const page = await mountPage()
    const links = page.findAll('a[download]')
    expect(links.map((link) => link.attributes('href')).sort()).toEqual(
      FILES.map(({ file }) => `${MEDIA_KIT_FILES_PATH}/${file}`).sort(),
    )
    const names = links.map((link) => link.text().replace(/\s+/g, ' '))
    expect(new Set(names).size).toBe(names.length)
    page.unmount()
  })

  it('gives every picture alternative text and a size', async () => {
    const page = await mountPage()
    const images = page.findAll('img')
    expect(images).toHaveLength(ITEMS.length)
    for (const image of images) {
      expect(image.attributes('alt')).toBeTruthy()
      expect(Number(image.attributes('width'))).toBeGreaterThan(0)
      expect(Number(image.attributes('height'))).toBeGreaterThan(0)
    }
    page.unmount()
  })
})
