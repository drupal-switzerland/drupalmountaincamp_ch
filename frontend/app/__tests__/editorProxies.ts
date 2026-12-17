import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import TeaserProxy from '../components/Paragraph/Teaser/proxy.vue'
import TextImageProxy from '../components/Paragraph/TextImage/proxy.vue'

const image = {
  image: {
    alt: 'Attendees on the mountain',
    wide: {
      urlPath: '/sites/default/files/styles/wide/public/photo.jpg',
      width: 1090,
      height: 727,
    },
  },
}

describe('teaser in the editor', () => {
  it('shows the image of the linked page', async () => {
    const wrapper = await mountSuspended(TeaserProxy, {
      props: { node: { teaserImage: image } as never },
    })

    expect(wrapper.get('img').attributes('alt')).toBe(
      'Attendees on the mountain',
    )
  })

  it.each([
    ['the linked page has none', { node: {} as never }],
    ['there is no linked page', {}],
  ])('shows no image when %s', async (_, props) => {
    const wrapper = await mountSuspended(TeaserProxy, { props })

    expect(wrapper.find('img').exists()).toBe(false)
  })
})

describe('text with image in the editor', () => {
  it('shows the title, the text and the image', async () => {
    const wrapper = await mountSuspended(TextImageProxy, {
      props: {
        title: 'Hike',
        text: '<p>Up the <strong>hill</strong></p>',
        image: image as never,
      },
    })

    expect(wrapper.text()).toContain('Hike')
    expect(wrapper.get('.ck-content strong').text()).toBe('hill')
    expect(wrapper.get('img').attributes('alt')).toBe(
      'Attendees on the mountain',
    )
  })
})
