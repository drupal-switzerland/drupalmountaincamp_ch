import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import plausiblePlugin from '../plugins/plausible.client'
import useDrupalUser from '../composables/useDrupalUser'
import {
  createPlausibleQueue,
  isCountedVisit,
  PLAUSIBLE_SCRIPT_URL,
} from '../helpers/plausible'

const { useHead } = vi.hoisted(() => ({ useHead: vi.fn() }))

mockNuxtImport('useHead', () => useHead)

const PAGE = 'https://drupalmountaincamp.ch/program'

describe('isCountedVisit', () => {
  it.each([PAGE, `${PAGE}?utm_source=linkedin`])('counts %s', (url) => {
    expect(isCountedVisit(new URL(url), false)).toBe(true)
  })

  it.each([
    'http://localhost:3000/program',
    'https://drupalmountaincamp-ch.ddev.site/program',
    'https://nginx.prod.example.amazee.io/program',
    'https://drupalmountaincamp.ch.example.com/program',
    `${PAGE}?blokkliEditing=1`,
    `${PAGE}?blokkliPreview=1`,
  ])('does not count %s', (url) => {
    expect(isCountedVisit(new URL(url), false)).toBe(false)
  })

  it('does not count an editor', () => {
    expect(isCountedVisit(new URL(PAGE), true)).toBe(false)
  })
})

describe('createPlausibleQueue', () => {
  it('keeps calls made before the script has loaded', () => {
    const queue = createPlausibleQueue()
    queue('Ticket', { props: { type: 'early' } })

    expect(queue.q).toEqual([['Ticket', { props: { type: 'early' } }]])
    expect(queue.o).toEqual({})
  })
})

describe('Plausible plugin', () => {
  function runPlugin(href: string, accessToolbar: boolean) {
    vi.stubGlobal('location', new URL(href))
    useDrupalUser().value = { fetched: true, accessToolbar }
    return (plausiblePlugin as unknown as (app: unknown) => void)(useNuxtApp())
  }

  beforeEach(() => {
    useHead.mockReset()
    delete window.plausible
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    useDrupalUser().value = { fetched: false, accessToolbar: false }
  })

  it('loads the script for a visitor', () => {
    runPlugin(PAGE, false)

    expect(window.plausible?.o).toEqual({})
    expect(useHead).toHaveBeenCalledWith({
      script: [{ src: PLAUSIBLE_SCRIPT_URL, async: true }],
    })
  })

  it.each([
    ['an editor', PAGE, true],
    ['another host', 'http://localhost:3000/program', false],
  ])('loads nothing for %s', (_label, href, accessToolbar) => {
    runPlugin(href, accessToolbar)

    expect(window.plausible).toBeUndefined()
    expect(useHead).not.toHaveBeenCalled()
  })
})
