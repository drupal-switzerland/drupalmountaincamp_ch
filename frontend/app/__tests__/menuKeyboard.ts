import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import GlobalMenuLinkGroup from '../components/PageHeader/GlobalMenuLinkGroup.vue'
import PageHeader from '../components/PageHeader/index.vue'
import DrupalMessages from '../components/DrupalMessages/index.vue'
import { MENU_ITEM_CURRENT, SUBMENU_ITEM_CURRENT } from '../helpers/navigation'

// Reactive, so a test can cross the breakpoint or change the page while a
// component is mounted.
const { viewport, currentRoute } = await vi.hoisted(async () => {
  const { reactive } = await import('vue')
  return {
    viewport: reactive({ isLessThanMd: false }),
    currentRoute: reactive({ path: '/' }),
  }
})

mockNuxtImport('useEasyTexts', () => () => ({
  $texts: (key: string) => key,
}))

mockNuxtImport(
  'useInitData',
  () => async () =>
    ref({
      mainMenuLinks: [
        {
          link: { label: 'News', url: { path: '/news' } },
          subtree: [
            { link: { label: 'Article', url: { path: '/news/a' } } },
            { link: { label: 'Other', url: { path: '/other' } } },
          ],
        },
        { link: { label: 'Davos', url: { path: '/davos' } }, subtree: [] },
        {
          link: { label: 'Sponsorship', url: { path: '/sponsorship' } },
          subtree: [
            { link: { label: 'Become', url: { path: '/sponsorship' } } },
            { link: { label: 'Ours', url: { path: '/sponsors' } } },
          ],
        },
      ],
    }),
)

mockNuxtImport('useTicketsLink', () => async () => ref(null))

mockNuxtImport('useViewport', () => () => ({
  isLessThanMd: computed(() => viewport.isLessThanMd),
}))

mockNuxtImport('useRoute', () => () => currentRoute)

async function mountGroup(linkIndex = 0) {
  return mountSuspended(GlobalMenuLinkGroup, {
    props: { linkIndex },
    attachTo: document.body,
  })
}

type Group = Awaited<ReturnType<typeof mountGroup>>

// The desktop toggle is the named chevron; the phone toggle is the whole row,
// named by its text.
const desktopToggle = (wrapper: Group) => wrapper.get('button[aria-label]')
const phoneToggle = (wrapper: Group) =>
  wrapper.get('button[aria-controls]:not([aria-label])')
const submenuOf = (wrapper: Group) =>
  wrapper.get(`#${desktopToggle(wrapper).attributes('aria-controls')}`)

const pointer = (type: string, pointerType: string) =>
  new PointerEvent(type, { pointerType })
const mousePointer = (type: string) => pointer(type, 'mouse')

// The element that takes the pointer for the row and its dropdown.
const groupOf = (wrapper: Group) => phoneToggle(wrapper).element.parentElement!

function pressEscapeOnWindow() {
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
}

// The menu state is shared between components, and so between tests.
beforeEach(() => {
  viewport.isLessThanMd = false
  currentRoute.path = '/'
  useMainMenuOpen().value = false
  useMainMenuToggleFocusRequests().value = 0
  useDrupalMessages().messages.value = []
})

describe('header with its menu', () => {
  async function mountHeaderWithMenu() {
    const wrapper = await mountSuspended(PageHeader, {
      attachTo: document.body,
    })
    return {
      wrapper,
      menuToggle: wrapper.get('button[aria-controls="global-menu"]'),
      phoneToggle: wrapper.get('nav button[aria-controls]:not([aria-label])'),
      desktopToggle: wrapper.get('nav button[aria-label][aria-controls]'),
    }
  }

  it('closes the phone list on Escape pressed in it, then the menu on the next one', async () => {
    viewport.isLessThanMd = true
    const { wrapper, menuToggle, phoneToggle } = await mountHeaderWithMenu()

    await menuToggle.trigger('click')
    await phoneToggle.trigger('click')
    const subLink = wrapper.get('a[href="/news/a"]')
    ;(subLink.element as HTMLElement).focus()

    await subLink.trigger('keydown', { key: 'Escape' })
    await nextTick()
    expect(phoneToggle.attributes('aria-expanded')).toBe('false')
    expect(menuToggle.attributes('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(phoneToggle.element)

    pressEscapeOnWindow()
    await nextTick()
    expect(menuToggle.attributes('aria-expanded')).toBe('false')
    wrapper.unmount()
  })

  it('opens the group with the phone menu on a page inside it', async () => {
    viewport.isLessThanMd = true
    currentRoute.path = '/news/a'
    const { wrapper, menuToggle, phoneToggle } = await mountHeaderWithMenu()

    expect(phoneToggle.attributes('aria-expanded')).toBe('false')
    await menuToggle.trigger('click')
    await nextTick()
    expect(phoneToggle.attributes('aria-expanded')).toBe('true')
    wrapper.unmount()
  })

  it('leaves the group closed with the phone menu on other pages', async () => {
    viewport.isLessThanMd = true
    currentRoute.path = '/davos'
    const { wrapper, menuToggle, phoneToggle } = await mountHeaderWithMenu()

    await menuToggle.trigger('click')
    await nextTick()
    expect(phoneToggle.attributes('aria-expanded')).toBe('false')
    wrapper.unmount()
  })

  // On phones the menu is hidden until it is opened, so the button that opens
  // it is the nearest thing that can take focus.
  it('moves focus from a desktop dropdown link to the menu button when the viewport becomes a phone', async () => {
    const { wrapper, menuToggle, desktopToggle } = await mountHeaderWithMenu()

    await desktopToggle.trigger('click')
    ;(wrapper.get('a[href="/news/a"]').element as HTMLElement).focus()

    viewport.isLessThanMd = true
    await nextTick()
    await nextTick()
    expect(desktopToggle.attributes('aria-expanded')).toBe('false')
    expect(menuToggle.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(menuToggle.element)
    wrapper.unmount()
  })

  it('leaves focus alone at that change when it was outside the group', async () => {
    const { wrapper, desktopToggle } = await mountHeaderWithMenu()
    const outside = wrapper.get('a[href="/davos"]')

    await desktopToggle.trigger('click')
    ;(outside.element as HTMLElement).focus()

    viewport.isLessThanMd = true
    await nextTick()
    await nextTick()
    expect(desktopToggle.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(outside.element)
    wrapper.unmount()
  })

  it('moves focus from the phone row to the desktop toggle when a phone becomes a desktop', async () => {
    viewport.isLessThanMd = true
    const { wrapper, menuToggle, phoneToggle, desktopToggle } =
      await mountHeaderWithMenu()

    await menuToggle.trigger('click')
    await phoneToggle.trigger('click')
    ;(phoneToggle.element as HTMLElement).focus()

    viewport.isLessThanMd = false
    await nextTick()
    await nextTick()
    expect(desktopToggle.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(desktopToggle.element)
    wrapper.unmount()
  })
})

describe('phone menu', () => {
  async function mountHeader() {
    return mountSuspended(PageHeader, {
      attachTo: document.body,
      global: { stubs: { PageHeaderGlobalMenu: true } },
    })
  }

  it('closes on Escape wherever focus is, and focuses the toggle', async () => {
    const wrapper = await mountHeader()
    const toggle = wrapper.get('button[aria-controls="global-menu"]')

    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('true')

    pressEscapeOnWindow()
    await nextTick()
    expect(toggle.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(toggle.element)
    wrapper.unmount()
  })

  it('draws the toggle focus ring inside the button', async () => {
    const wrapper = await mountHeader()

    expect(
      wrapper.get('button[aria-controls="global-menu"]').classes(),
    ).toContain('[--focus-ring-offset:calc(var(--focus-ring-width)_*_-1)]')
    wrapper.unmount()
  })
})

describe('main menu marks', () => {
  async function mountMenu() {
    return mountSuspended(
      (await import('../components/PageHeader/GlobalMenu.vue')).default,
    )
  }

  // The link keeps its classes apart from the fill; the label turns bold in a
  // box that always reserves the bold width, so nothing moves or reflows.
  it('marks the current page with a fill and bold text, and the same classes otherwise', async () => {
    currentRoute.path = '/davos'
    const wrapper = await mountMenu()
    const current = wrapper.get('a[href="/davos"]').classes()

    currentRoute.path = '/'
    await nextTick()
    const other = wrapper.get('a[href="/davos"]').classes()

    const fill = MENU_ITEM_CURRENT.split(' ')
    expect(current).toEqual(expect.arrayContaining(fill))
    // The router adds its own active classes; they carry no style here.
    const layout = (classes: string[]) =>
      classes.filter(
        (c) =>
          !fill.includes(c) &&
          !c.startsWith('hover:') &&
          !c.startsWith('nuxt-link'),
      )
    expect(layout(current)).toEqual(layout(other))
    expect(current.join(' ')).not.toMatch(/underline|border|font-bold/)

    const label = wrapper.get('a[href="/davos"] [data-label]')
    expect(label.classes()).not.toContain('font-bold')
    expect(label.classes()).toContain('after:font-bold')
    expect(label.attributes('data-label')).toBe('Davos')
    currentRoute.path = '/davos'
    await nextTick()
    expect(label.classes()).toContain('font-bold')
  })

  it('starts every label 12px in: links, the phone row and the desktop group', async () => {
    const wrapper = await mountMenu()

    for (const selector of [
      'a[href="/davos"]',
      'a[href="/news/a"]',
      'nav button[aria-controls]:not([aria-label])',
    ]) {
      expect(wrapper.get(selector).classes()).toEqual(
        expect.arrayContaining(['rounded-lg', 'px-3']),
      )
    }
    const groupLink = wrapper.get('a[href="/news"]')
    expect(groupLink.classes()).toContain('pl-3')
    expect(groupLink.element.parentElement!.classList).toContain('rounded-lg')
  })

  it('marks the current submenu link and its group with a fill', async () => {
    currentRoute.path = '/news/a'
    const wrapper = await mountMenu()

    expect(wrapper.get('a[href="/news/a"]').classes()).toEqual(
      expect.arrayContaining(SUBMENU_ITEM_CURRENT.split(' ')),
    )
    expect(wrapper.get('a[href="/other"]').classes()).not.toEqual(
      expect.arrayContaining(SUBMENU_ITEM_CURRENT.split(' ')),
    )
    expect(
      wrapper.get('a[href="/news"]').element.parentElement!.classList,
    ).toContain(MENU_ITEM_CURRENT)
  })
})

describe('main menu submenu toggles', () => {
  it('has a named desktop button outside the link that controls the submenu', async () => {
    const wrapper = await mountGroup()
    const toggle = desktopToggle(wrapper)

    expect(toggle.attributes('type')).toBe('button')
    expect(toggle.attributes('aria-label')).toBe('News menu.submenu')
    expect(toggle.element.closest('a')).toBeNull()
    expect(
      wrapper.find(`#${toggle.attributes('aria-controls')}`).exists(),
    ).toBe(true)
  })

  it('has a phone button that is the whole row, named by its text, controlling the same submenu', async () => {
    const wrapper = await mountGroup()
    const toggle = phoneToggle(wrapper)

    expect(toggle.attributes('type')).toBe('button')
    expect(toggle.text()).toBe('News')
    expect(toggle.classes()).toEqual(
      expect.arrayContaining(['w-full', 'md:hidden']),
    )
    expect(toggle.attributes('aria-controls')).toBe(
      desktopToggle(wrapper).attributes('aria-controls'),
    )
  })

  it('marks its submenu light from md, so focus rings in the dropdown are navy', async () => {
    const wrapper = await mountGroup()

    expect(submenuOf(wrapper).classes()).toEqual(
      expect.arrayContaining(['on-light-from-md', 'md:bg-white']),
    )
  })

  it('hides the closed submenu and makes it inert', async () => {
    const wrapper = await mountGroup()

    expect(submenuOf(wrapper).classes()).toContain('hidden')
    expect(submenuOf(wrapper).attributes('inert')).toBeDefined()

    await phoneToggle(wrapper).trigger('click')
    expect(submenuOf(wrapper).classes()).not.toContain('hidden')
    expect(submenuOf(wrapper).attributes('inert')).toBeUndefined()
    expect(desktopToggle(wrapper).attributes('aria-expanded')).toBe('true')
    wrapper.unmount()
  })
})

describe('main menu dropdown on desktop', () => {
  it('opens, and Escape closes and returns focus to the toggle', async () => {
    const wrapper = await mountGroup()
    const toggle = desktopToggle(wrapper)

    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('true')

    await submenuOf(wrapper).get('a').trigger('keydown', { key: 'Escape' })
    await nextTick()
    expect(toggle.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(toggle.element)
    wrapper.unmount()
  })

  it('opened by hover, closes on Escape without taking focus', async () => {
    const wrapper = await mountGroup()

    groupOf(wrapper).dispatchEvent(mousePointer('pointerenter'))
    await nextTick()
    expect(desktopToggle(wrapper).attributes('aria-expanded')).toBe('true')

    pressEscapeOnWindow()
    await nextTick()
    expect(desktopToggle(wrapper).attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(document.body)
    wrapper.unmount()
  })

  it('opened by hover, Escape on the parent link closes it and keeps focus there', async () => {
    const wrapper = await mountGroup()
    const link = wrapper.get('a[href="/news"]')

    groupOf(wrapper).dispatchEvent(mousePointer('pointerenter'))
    ;(link.element as HTMLElement).focus()
    await nextTick()

    await link.trigger('keydown', { key: 'Escape' })
    expect(desktopToggle(wrapper).attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(link.element)
    wrapper.unmount()
  })

  it('stays open when a click on it blurs focus to nothing', async () => {
    const wrapper = await mountGroup()
    await desktopToggle(wrapper).trigger('click')

    await submenuOf(wrapper).trigger('focusout', { relatedTarget: null })
    expect(desktopToggle(wrapper).attributes('aria-expanded')).toBe('true')

    await submenuOf(wrapper).trigger('focusout', {
      relatedTarget: document.body,
    })
    expect(desktopToggle(wrapper).attributes('aria-expanded')).toBe('false')
    wrapper.unmount()
  })
})

describe('main menu dropdown on a touch screen at desktop width', () => {
  it('opens with the first tap on the chevron', async () => {
    const wrapper = await mountGroup()
    const toggle = desktopToggle(wrapper)

    groupOf(wrapper).dispatchEvent(pointer('pointerenter', 'touch'))
    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('true')

    groupOf(wrapper).dispatchEvent(pointer('pointerleave', 'touch'))
    await nextTick()
    expect(toggle.attributes('aria-expanded')).toBe('true')
    wrapper.unmount()
  })
})

describe('main menu dropdown when the pointer leaves on desktop', () => {
  let unmount = () => {}

  afterEach(() => {
    unmount()
    unmount = () => {}
  })

  it('stays open while keyboard focus is in it, and closes when focus leaves', async () => {
    const wrapper = await mountGroup()
    unmount = () => wrapper.unmount()
    const toggle = desktopToggle(wrapper)
    await toggle.trigger('click')
    const subLink = wrapper.get('a[href="/news/a"]').element as HTMLElement
    subLink.focus()

    groupOf(wrapper).dispatchEvent(mousePointer('pointerleave'))
    await nextTick()
    expect(toggle.attributes('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(subLink)

    subLink.dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: document.body,
      }),
    )
    await nextTick()
    expect(toggle.attributes('aria-expanded')).toBe('false')
  })

  it('closes a dropdown opened by hover while focus is elsewhere', async () => {
    const wrapper = await mountGroup()
    unmount = () => wrapper.unmount()

    groupOf(wrapper).dispatchEvent(mousePointer('pointerenter'))
    await nextTick()
    expect(desktopToggle(wrapper).attributes('aria-expanded')).toBe('true')

    groupOf(wrapper).dispatchEvent(mousePointer('pointerleave'))
    await nextTick()
    expect(desktopToggle(wrapper).attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(document.body)
  })
})

describe('main menu list on phones', () => {
  beforeEach(() => {
    viewport.isLessThanMd = true
  })

  it('opens and closes with the row button, keeping focus on it', async () => {
    const wrapper = await mountGroup()
    const toggle = phoneToggle(wrapper)
    ;(toggle.element as HTMLElement).focus()

    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(toggle.element)

    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('false')
    wrapper.unmount()
  })

  it('does not open on hover', async () => {
    const wrapper = await mountGroup()

    groupOf(wrapper).dispatchEvent(mousePointer('pointerenter'))
    await nextTick()
    expect(phoneToggle(wrapper).attributes('aria-expanded')).toBe('false')
    wrapper.unmount()
  })

  it('stays open when focus moves on to the rest of the menu', async () => {
    const wrapper = await mountGroup()
    await phoneToggle(wrapper).trigger('click')

    await submenuOf(wrapper).trigger('focusout', {
      relatedTarget: document.body,
    })
    pressEscapeOnWindow()
    await nextTick()
    expect(phoneToggle(wrapper).attributes('aria-expanded')).toBe('true')
    wrapper.unmount()
  })

  it('closes a desktop dropdown on phones and asks for focus on the menu button', async () => {
    viewport.isLessThanMd = false
    const wrapper = await mountGroup()
    await desktopToggle(wrapper).trigger('click')
    ;(wrapper.get('a[href="/news/a"]').element as HTMLElement).focus()

    viewport.isLessThanMd = true
    await nextTick()
    await nextTick()
    expect(phoneToggle(wrapper).attributes('aria-expanded')).toBe('false')
    expect(useMainMenuToggleFocusRequests().value).toBe(1)
    wrapper.unmount()
  })

  it('closes with the route change', async () => {
    const wrapper = await mountGroup()
    await phoneToggle(wrapper).trigger('click')

    currentRoute.path = '/news/a'
    await nextTick()
    expect(phoneToggle(wrapper).attributes('aria-expanded')).toBe('false')
    wrapper.unmount()
  })
})

// Messages go into the region two animation frames after it mounts.
async function nextFrames() {
  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  )
  await nextTick()
}

async function mountMessages(
  options: Parameters<typeof mountSuspended>[1] = {},
) {
  const wrapper = await mountSuspended(DrupalMessages, options)
  await nextFrames()
  return wrapper
}

describe('Drupal messages', () => {
  // A region announces what is added to it, not what it holds when it
  // enters the page: messages that came with the page wait until it is there.
  it('puts the messages that came with the page into the region only after it is there', async () => {
    useDrupalMessages().messages.value = [{ type: 'status', message: 'Saved' }]
    const wrapper = await mountSuspended(DrupalMessages)
    const region = wrapper.get('[aria-live="polite"]')

    expect(region.element.childElementCount).toBe(0)

    await nextFrames()
    expect(wrapper.get('[aria-live="polite"]').element).toBe(region.element)
    expect(region.text()).toContain('Saved')
  })

  it('adds a message to a live region that is already there', async () => {
    useDrupalMessages().messages.value = []
    const wrapper = await mountMessages()
    const region = wrapper.get('[aria-live="polite"]')
    expect(region.element.childElementCount).toBe(0)

    useDrupalMessages().messages.value = [{ type: 'status', message: 'Saved' }]
    await nextTick()

    expect(wrapper.get('[aria-live="polite"]').element).toBe(region.element)
    expect(region.text()).toContain('Saved')
  })

  it('dismisses one message with a named button', async () => {
    useDrupalMessages().messages.value = [
      { type: 'status', message: 'First' },
      { type: 'error', message: 'Second' },
    ]
    const wrapper = await mountMessages()
    const buttons = wrapper.findAll('button')

    expect(buttons).toHaveLength(2)
    expect(buttons[0]!.attributes('aria-label')).toBe('messages.dismiss')

    await buttons[0]!.trigger('click')
    expect(useDrupalMessages().messages.value).toEqual([
      { type: 'error', message: 'Second' },
    ])
  })

  // A live region reads text that changes. Reusing the first message's
  // element for the second would read the second one out again.
  it('keeps the element of a message when the one before it is dismissed', async () => {
    useDrupalMessages().messages.value = [
      { type: 'status', message: 'First' },
      { type: 'error', message: 'Second' },
    ]
    const wrapper = await mountMessages()
    const second = wrapper.get('[aria-live="polite"]').element.children[1]

    await wrapper.findAll('button')[0]!.trigger('click')

    expect(wrapper.get('[aria-live="polite"]').element.children[0]).toBe(second)
  })

  it('says the type of an error or a warning in words, not only by colour', async () => {
    useDrupalMessages().messages.value = [
      { type: 'error', message: 'Not saved' },
      { type: 'warning', message: 'Check the date' },
      { type: 'status', message: 'Saved' },
    ]
    const wrapper = await mountMessages()
    const rows = wrapper.get('[aria-live="polite"]').element.children
    const prefix = (row: Element) =>
      row.querySelector('.sr-only')?.textContent?.trim()

    expect(prefix(rows[0]!)).toBe('messages.error:')
    expect(prefix(rows[1]!)).toBe('messages.warning:')
    expect(prefix(rows[2]!)).toBeUndefined()
  })

  it('moves focus to the next message, then to main, when a focused Dismiss button goes away', async () => {
    const main = document.createElement('main')
    main.id = 'main-content'
    main.tabIndex = -1
    document.body.append(main)
    useDrupalMessages().messages.value = [
      { type: 'status', message: 'First' },
      { type: 'error', message: 'Second' },
    ]
    const wrapper = await mountMessages({
      attachTo: document.body,
    })

    const first = wrapper.findAll('button')[0]!
    ;(first.element as HTMLElement).focus()
    await first.trigger('click')
    await nextTick()
    const remaining = wrapper.findAll('button')
    expect(remaining).toHaveLength(1)
    expect(document.activeElement).toBe(remaining[0]!.element)

    await remaining[0]!.trigger('click')
    await nextTick()
    expect(document.activeElement).toBe(main)
    wrapper.unmount()
    main.remove()
  })

  // With a second message and main on the page, both places focus could be
  // moved to exist, so only the guard keeps it where it is.
  it('leaves focus alone when a message is dismissed without focus on its button', async () => {
    const main = document.createElement('main')
    main.id = 'main-content'
    main.tabIndex = -1
    const elsewhere = document.createElement('button')
    document.body.append(main, elsewhere)
    useDrupalMessages().messages.value = [
      { type: 'status', message: 'First' },
      { type: 'error', message: 'Second' },
    ]
    const wrapper = await mountMessages({
      attachTo: document.body,
    })
    elsewhere.focus()

    await wrapper.findAll('button')[0]!.trigger('click')
    await nextTick()

    expect(wrapper.findAll('button')).toHaveLength(1)
    expect(document.activeElement).toBe(elsewhere)
    wrapper.unmount()
    main.remove()
    elsewhere.remove()
  })
})

describe('Drupal messages: clicks outside the dismiss button', () => {
  it('keeps a message open when its text or a link in it is clicked', async () => {
    useDrupalMessages().messages.value = [
      { type: 'status', message: 'Saved. <a href="/node/1">View</a>' },
    ]
    const wrapper = await mountMessages()

    await wrapper.get('[aria-live="polite"] a').trigger('click')
    await wrapper.get('[aria-live="polite"] > div').trigger('click')

    expect(useDrupalMessages().messages.value).toHaveLength(1)
  })
})

describe('main menu current item and parent link', () => {
  const labelOf = (wrapper: Group, href: string) =>
    wrapper.get(
      `#${desktopToggle(wrapper).attributes('aria-controls')} a[href="${href}"] [data-label]`,
    )

  it('marks the current sub-link with bold text as well as the fill', async () => {
    currentRoute.path = '/news/a'
    const wrapper = await mountGroup()

    expect(labelOf(wrapper, '/news/a').classes()).toContain('font-bold')
    expect(labelOf(wrapper, '/other').classes()).not.toContain('font-bold')
    wrapper.unmount()
  })

  it('on phones, lists the parent page when no child links to it', async () => {
    viewport.isLessThanMd = true
    const wrapper = await mountGroup()
    await phoneToggle(wrapper).trigger('click')

    expect(
      submenuOf(wrapper)
        .findAll('a')
        .map((a) => a.attributes('href')),
    ).toEqual(['/news', '/news/a', '/other'])
    wrapper.unmount()
  })

  it('does not repeat the parent page when a child links to it', async () => {
    viewport.isLessThanMd = true
    const wrapper = await mountGroup(2)
    await phoneToggle(wrapper).trigger('click')

    expect(
      submenuOf(wrapper)
        .findAll('a')
        .map((a) => a.attributes('href')),
    ).toEqual(['/sponsorship', '/sponsors'])
    wrapper.unmount()
  })
})
