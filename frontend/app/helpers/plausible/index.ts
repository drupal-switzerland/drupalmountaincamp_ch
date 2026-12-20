import { CANONICAL_HOST } from '../../../config/publicHosts'

/** Names the site in its path; the Plausible site settings show it. */
export const PLAUSIBLE_SCRIPT_URL =
  'https://stats.sinduri.lol/js/pa-1yJ1H01dsHrZV2wqzRmKC.js'

const EDITOR_PARAMS = ['blokkliEditing', 'blokkliPreview']

type PlausibleCall = [event: string, options?: Record<string, unknown>]

/** What Plausible's script looks for when it loads: calls so far and options. */
export type PlausibleQueue = {
  (...call: PlausibleCall): void
  q: PlausibleCall[]
  o: Record<string, unknown>
}

/** Only visits to the production site count, and not those of its editors. */
export function isCountedVisit(url: URL, isEditor: boolean): boolean {
  return (
    url.hostname === CANONICAL_HOST &&
    !isEditor &&
    !EDITOR_PARAMS.some((param) => url.searchParams.has(param))
  )
}

export function createPlausibleQueue(): PlausibleQueue {
  const q: PlausibleCall[] = []
  return Object.assign((...call: PlausibleCall) => void q.push(call), {
    q,
    o: {},
  })
}
