import { describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import ParagraphImage from '../components/Paragraph/Image/index.vue'

const { blokkli } = vi.hoisted(() => ({
  blokkli: {
    parentType: undefined as string | undefined,
    options: {} as Record<string, string>,
  },
}))

mockNuxtImport('defineBlokkli', () => () => ({
  index: ref(0),
  parentType: ref(blokkli.parentType),
  options: ref(blokkli.options),
}))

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

function mountImage(options: Record<string, string>, parentType?: string) {
  blokkli.options = options
  blokkli.parentType = parentType
  return mountSuspended(ParagraphImage, { props: { image } })
}

function columnClasses(wrapper: Awaited<ReturnType<typeof mountImage>>) {
  return [...wrapper.get('figure').element.parentElement!.classList]
}

describe('image paragraph', () => {
  it('shows the image with its alternative text', async () => {
    const wrapper = await mountImage({ imageFormat: 'big' })

    expect(wrapper.get('img').attributes('alt')).toBe(
      'Attendees on the mountain',
    )
  })

  it.each([
    ['big', 'lg:col-span-12'],
    ['text', 'lg:col-span-8'],
    ['small', 'lg:col-span-6'],
  ])('puts the %s format in the page grid', async (imageFormat, columns) => {
    const wrapper = await mountImage({ imageFormat })

    expect(wrapper.classes()).toContain('grid-container')
    expect(columnClasses(wrapper)).toContain(columns)
  })

  it('lets the full format leave the page grid', async () => {
    const wrapper = await mountImage({ imageFormat: 'full' })

    expect(wrapper.classes()).not.toContain('grid-container')
  })

  it('ignores the format inside another paragraph', async () => {
    const wrapper = await mountImage({ imageFormat: 'big' }, 'accordion')

    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['grid-container', 'is-small']),
    )
    expect(columnClasses(wrapper)).toContain('lg:col-span-8')
  })

  it.each([
    ['small', 'py-6'],
    ['large', 'py-12'],
  ])('has %s spacing', async (spacing, padding) => {
    const wrapper = await mountImage({ spacing })

    expect(wrapper.classes()).toContain(padding)
  })
})
