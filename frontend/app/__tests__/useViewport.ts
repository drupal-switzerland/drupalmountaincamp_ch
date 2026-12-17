import { describe, expect, it, vi } from 'vitest'
import { SCREENS } from '~/tailwind/screens'
import useViewport from '../composables/useViewport'

const { width } = vi.hoisted(() => ({ width: { value: 0 } }))

vi.mock('@vueuse/core', async (original) => ({
  ...(await original<typeof import('@vueuse/core')>()),
  useWindowSize: () => ({ width }),
}))

function viewportAt(pixels: number) {
  width.value = pixels
  const viewport = useViewport()
  return {
    sm: viewport.isSmUpwards.value,
    md: viewport.isMdUpwards.value,
    belowMd: viewport.isLessThanMd.value,
    belowLg: viewport.isLessThanLg.value,
  }
}

describe('useViewport', () => {
  it.each([
    [SCREENS.sm - 1, { sm: false, md: false, belowMd: true, belowLg: true }],
    [SCREENS.sm, { sm: true, md: false, belowMd: true, belowLg: true }],
    [SCREENS.md - 1, { sm: true, md: false, belowMd: true, belowLg: true }],
    [SCREENS.md, { sm: true, md: true, belowMd: false, belowLg: true }],
    [SCREENS.lg - 1, { sm: true, md: true, belowMd: false, belowLg: true }],
    [SCREENS.lg, { sm: true, md: true, belowMd: false, belowLg: false }],
  ])('switches at the breakpoints: %d px', (pixels, expected) => {
    expect(viewportAt(pixels)).toEqual(expected)
  })
})
