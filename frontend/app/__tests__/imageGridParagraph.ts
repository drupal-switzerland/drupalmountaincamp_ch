import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import ImageGrid from '../components/Paragraph/ImageGrid/index.vue'
import ImageGridItem from '../components/Paragraph/ImageGridItem/index.vue'
import { IMAGE_GRID, type ImageGridContext } from '../composables/imageGrid'

const { blokkli } = vi.hoisted(() => ({
  blokkli: {
    options: {} as Record<string, string>,
  },
}))

mockNuxtImport('defineBlokkli', () => () => ({
  index: ref(0),
  parentType: ref(undefined),
  options: ref(blokkli.options),
}))

// Table handling is not under test and needs document.fonts.
mockNuxtImport('useScrollableTables', () => () => {})

const image = {
  name: 'Attendees',
  image: {
    alt: 'Attendees on the mountain',
    wide: {
      urlPath: '/sites/default/files/styles/wide/public/photo.jpg',
      width: 1090,
      height: 727,
    },
  },
}

const link = { uri: { path: '/sessions' } }

function mountGrid(title: string | undefined, options: Record<string, string>) {
  blokkli.options = { columns: '3', shape: 'original', ...options }
  return mountSuspended(ImageGrid, {
    props: { title, paragraphs: [] },
    global: { stubs: { BlokkliField: true } },
  })
}

function mountItem(
  props: Record<string, unknown>,
  context: Partial<ImageGridContext> = {},
) {
  return mountSuspended(ImageGridItem, {
    props: { image, ...props },
    global: {
      provide: {
        [IMAGE_GRID as symbol]: computed(() => ({
          shape: 'original',
          itemHeading: 'h3',
          ...context,
        })),
      },
    },
  })
}

describe('image grid paragraph', () => {
  beforeEach(() => {
    blokkli.options = {}
  })

  it('has a heading only when it has a title', async () => {
    expect((await mountGrid('Gallery', {})).findAll('h2')).toHaveLength(1)
    expect((await mountGrid('  ', {})).findAll('h2')).toHaveLength(0)
    expect((await mountGrid(undefined, {})).findAll('h2')).toHaveLength(0)
  })

  it.each([
    ['2', ['sm:grid-cols-2'], ['lg:grid-cols-3', 'lg:grid-cols-4']],
    ['3', ['sm:grid-cols-2', 'lg:grid-cols-3'], ['lg:grid-cols-4']],
    ['4', ['sm:grid-cols-2', 'lg:grid-cols-4'], ['lg:grid-cols-3']],
  ])(
    'shows %s columns on wide screens and one on phones',
    async (columns, present, absent) => {
      const list = (await mountGrid('Gallery', { columns })).get(
        'blokkli-field-stub',
      )
      expect(list.classes()).toEqual(expect.arrayContaining(present))
      for (const name of absent) {
        expect(list.classes()).not.toContain(name)
      }
      expect(list.classes().some((name) => /^grid-cols-/.test(name))).toBe(
        false,
      )
    },
  )
})

describe('image grid item', () => {
  it('uses the heading level the grid gives it', async () => {
    expect((await mountItem({ title: 'Hike' })).find('h3').text()).toBe('Hike')
    const asH2 = await mountItem({ title: 'Hike' }, { itemHeading: 'h2' })
    expect(asH2.find('h2').text()).toBe('Hike')
    expect(asH2.find('h3').exists()).toBe(false)
  })

  it('has no heading without a title', async () => {
    const wrapper = await mountItem({ title: ' ' })
    expect(wrapper.find('h2, h3').exists()).toBe(false)
  })

  it('shows the description below the image', async () => {
    const wrapper = await mountItem({
      title: 'Hike',
      text: '<p>Up the <strong>hill</strong></p>',
    })
    expect(wrapper.find('.ck-content strong').text()).toBe('hill')
    const html = wrapper.html()
    expect(html.indexOf('<img')).toBeLessThan(html.indexOf('ck-content'))
  })

  it('with a link and a title, has one link named by the title', async () => {
    const links = (await mountItem({ title: 'Hike', link })).findAll('a')
    expect(links).toHaveLength(1)
    expect(links[0]!.text()).toBe('Hike')
    expect(links[0]!.attributes('href')).toBe('/sessions')
  })

  it('with a link and no title, links the image, named by its alt text', async () => {
    const links = (await mountItem({ link })).findAll('a')
    expect(links).toHaveLength(1)
    expect(links[0]!.find('img').attributes('alt')).toBe(
      'Attendees on the mountain',
    )
  })

  it('without a link, has no link', async () => {
    expect((await mountItem({ title: 'Hike' })).find('a').exists()).toBe(false)
  })

  it.each([
    ['original', undefined],
    ['landscape', '1.5'],
    ['square', '1'],
  ] as const)('crops a %s image to its shape', async (shape, ratio) => {
    const img = (await mountItem({}, { shape })).get('img')
    const style = img.attributes('style') ?? ''
    if (ratio) {
      expect(style).toContain(`aspect-ratio: ${ratio}`)
    } else {
      expect(style).not.toContain('aspect-ratio')
    }
  })
})
