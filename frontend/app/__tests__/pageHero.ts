import { afterEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import PageHero from '../components/PageHero/index.vue'

const { breadcrumb } = vi.hoisted(() => ({
  breadcrumb: { value: [] as { title: string; url: { path: string } }[] },
}))

mockNuxtImport('useDisplayedBreadcrumbLinks', () => () => breadcrumb)
mockNuxtImport('useEasyTexts', () => () => ({
  $texts: (key: string) => key,
}))

async function mountHero(slots = {}) {
  return await mountSuspended(PageHero, { props: { title: 'Venue' }, slots })
}

describe('page hero', () => {
  afterEach(() => {
    breadcrumb.value = []
  })

  it('has the title as its only heading', async () => {
    const headings = (await mountHero()).findAll('h1, h2, h3')

    expect(headings.map((heading) => heading.text())).toEqual(['Venue'])
  })

  it('gives a replaced title its classes', async () => {
    const wrapper = await mountHero({
      title: ({ titleClass }: { titleClass: string }) =>
        h('h1', { class: titleClass }, 'Editable venue'),
    })

    expect(wrapper.findAll('h1')).toHaveLength(1)
    expect(wrapper.get('h1').text()).toBe('Editable venue')
    expect(wrapper.get('h1').classes()).toContain('leading-none')
  })

  it('has the lead only when there is one', async () => {
    expect((await mountHero()).find('.page-hero-lead').exists()).toBe(false)

    const wrapper = await mountHero({ lead: () => 'At the lake' })
    expect(wrapper.get('.page-hero-lead').text()).toBe('At the lake')
  })

  it('starts the breadcrumb at the homepage when Drupal sends none', async () => {
    const links = (await mountHero()).findAll('.breadcrumb a')

    expect(links.map((link) => link.attributes('href'))).toEqual(['/'])
  })

  it('shows the breadcrumb of the route', async () => {
    breadcrumb.value = [
      { title: 'Home', url: { path: '/' } },
      { title: 'About', url: { path: '/about' } },
    ]
    const links = (await mountHero()).findAll('.breadcrumb a')

    expect(links.map((link) => link.attributes('href'))).toEqual([
      '/',
      '/about',
    ])
  })
})
