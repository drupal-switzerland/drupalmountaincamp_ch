import { clearNuxtState } from '#imports'

// Module state the plugins set up once per app. Clearing it changes the
// current language, and nuxt-easy-texts then reads its cleared translations.
const MODULE_STATE_KEYS = [
  'nuxt-language-negotiation:language',
  'nuxt_easy_texts_translations',
  'nuxt_easy_texts_fallback',
  'nuxt_easy_texts_debug_enabled',
]

export function clearAppState(): void {
  clearNuxtState((key) => !MODULE_STATE_KEYS.includes(key))
}
