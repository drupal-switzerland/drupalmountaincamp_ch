import type { FetchResponse } from 'ofetch'
import type { H3Event } from 'h3'
import { MAX_AGE } from '../helpers'
import { hasDrupalSessionCookie } from '../../app/helpers/drupalSession'

function extractCacheTags(
  response: FetchResponse<unknown>,
  header: string,
): string[] {
  const value = response.headers.get(header) || ''
  if (typeof value !== 'string') {
    return []
  }

  return value
    .split(' ')
    .map((v) => v.trim())
    .filter(Boolean)
}

const PERMANENT = -1

/**
 * The max age in seconds for the X-Nuxt-Expires header of nuxt_multi_cache:
 * -1 for permanent, 0 for uncacheable, otherwise a Unix timestamp in seconds.
 */
function calculateMaxAge(expires: string | null): number {
  const expiresAt = parseInt(expires ?? '')
  if (expiresAt === PERMANENT) {
    return MAX_AGE.ONE_YEAR
  }

  const secondsLeft = expiresAt - Math.floor(Date.now() / 1000)
  return secondsLeft > 0 ? secondsLeft : MAX_AGE.UNCACHEABLE
}

/**
 * Extracts cacheability metadata from a Drupal fetch response.
 */
export function extractCacheability(
  response: FetchResponse<unknown>,
  event: H3Event,
) {
  const hasSessionCookie = hasDrupalSessionCookie(event.node.req.headers.cookie)
  // These tags are provided by the nuxt_multi_cache module and used to
  // cache the initData in the cache of nuxt_multi_cache in the frontend.
  const tagsNuxt = extractCacheTags(response, 'x-nuxt-cache-tags')

  // These tags are provided by the fastly module and used to invalidate
  // SSR full page caches on fastly.
  const tagsCdn = extractCacheTags(response, 'surrogate-key')

  // During development, we also pass the original Drupal cache tags.
  const tagsDrupal = extractCacheTags(response, 'x-drupal-cache-tags')

  const maxAge = calculateMaxAge(response.headers.get('x-nuxt-expires'))

  return {
    isCacheable: maxAge > 0 && !hasSessionCookie,
    maxAge,
    tagsNuxt,
    tagsCdn: tagsCdn.length ? tagsCdn : tagsDrupal,
    tagsDrupal,
  }
}
