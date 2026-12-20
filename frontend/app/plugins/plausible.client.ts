import useDrupalUser from '~/composables/useDrupalUser'
import {
  createPlausibleQueue,
  isCountedVisit,
  PLAUSIBLE_SCRIPT_URL,
  type PlausibleQueue,
} from '~/helpers/plausible'

declare global {
  interface Window {
    plausible?: PlausibleQueue
  }
}

/** The script itself counts route changes and clicks on outside links. */
export default defineNuxtPlugin({
  name: 'plausible',
  dependsOn: ['drupal-user'],
  setup() {
    const { accessToolbar } = useDrupalUser().value
    if (!isCountedVisit(new URL(window.location.href), accessToolbar)) {
      return
    }
    window.plausible = createPlausibleQueue()
    useHead({ script: [{ src: PLAUSIBLE_SCRIPT_URL, async: true }] })
  },
})
