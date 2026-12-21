<template>
  <!-- The wrapper groups focus, Escape and pointer handling for the row and
       its submenu. On desktop it spans the header height, so the pointer
       crosses no gap between the row and the dropdown. -->
  <div
    ref="group"
    v-click-away="clickAway"
    class="w-full md:relative md:flex md:h-full md:w-auto md:items-center"
    @keydown.esc="closeAndFocusToggle"
    @focusout="onFocusOut"
    @pointerenter="menuHoverOpen"
    @pointerleave="menuHoverClose"
  >
    <!-- Phone: the whole row opens and closes the links below it. -->
    <button
      ref="phoneToggle"
      type="button"
      class="my-1 flex min-h-12 w-full items-center justify-between rounded-lg px-3 text-left md:hidden"
      :class="
        isGroupActive && !subtreeOpen ? MENU_ITEM_CURRENT : MENU_ITEM_HOVER
      "
      :aria-expanded="subtreeOpen"
      :aria-controls="submenuId"
      @click="subtreeOpen = !subtreeOpen"
    >
      <PageHeaderMenuLabel
        :label="link.link.label"
        :current="isGroupActive && !subtreeOpen"
      />
      <SpriteSymbol
        name="chevron-down-menu"
        class="size-4 transition-transform duration-250 ease-in-out"
        :class="{ 'rotate-180': subtreeOpen }"
      />
    </button>

    <!-- Desktop: the label goes to the parent page, the chevron opens the
         dropdown. -->
    <div
      class="hidden items-center rounded-lg md:flex"
      :class="isGroupActive ? MENU_ITEM_CURRENT : MENU_ITEM_HOVER"
    >
      <VuepalLink
        :to="link.link.url?.path"
        :aria-current="route.path === link.link.url?.path ? 'page' : undefined"
        class="whitespace-nowrap py-2 pl-3 pr-1"
      >
        <PageHeaderMenuLabel
          :label="link.link.label"
          :current="isGroupActive"
        />
      </VuepalLink>
      <button
        ref="toggleButton"
        type="button"
        class="flex items-center self-stretch rounded-lg pl-1 pr-3"
        :aria-label="`${link.link.label} ${$texts('menu.submenu', 'submenu')}`"
        :aria-expanded="subtreeOpen"
        :aria-controls="submenuId"
        @click="subtreeOpen = !subtreeOpen"
      >
        <SpriteSymbol
          name="chevron-down-menu"
          class="size-4 transition-transform duration-250 ease-in-out"
          :class="{ 'rotate-180': subtreeOpen }"
        />
      </button>
    </div>

    <div
      :id="submenuId"
      ref="submenu"
      :inert="!subtreeOpen || undefined"
      :class="
        subtreeOpen
          ? 'block md:scale-y-100'
          : 'hidden md:pointer-events-none md:block md:scale-y-0'
      "
      class="on-light-from-md pb-2 pl-4 md:absolute md:left-0 md:top-full md:z-[100] md:w-max md:min-w-full md:origin-top md:rounded-lg md:bg-white md:p-2 md:text-primary-500 md:shadow-xl md:transition-transform md:duration-250 md:ease-in-out"
    >
      <ul class="flex flex-col md:gap-0.5">
        <!-- On phones the row only opens this list, so the parent page needs
             its own link here unless a child already points to it. -->
        <li v-if="parentNeedsPhoneLink" class="md:hidden">
          <VuepalLink
            :to="link.link.url?.path"
            :aria-current="
              route.path === link.link.url?.path ? 'page' : undefined
            "
            class="my-1 flex min-h-11 items-center rounded-lg px-3 text-lg"
            :class="isParentActive ? SUBMENU_ITEM_CURRENT : SUBMENU_ITEM_HOVER"
          >
            <PageHeaderMenuLabel
              :label="link.link.label"
              :current="isParentActive"
            />
          </VuepalLink>
        </li>
        <li v-for="(subLink, j) in link.subtree" :key="`subLink_${j}`">
          <VuepalLink
            :to="subLink.link?.url?.path"
            :aria-current="
              route.path === subLink.link?.url?.path ? 'page' : undefined
            "
            class="my-1 flex min-h-11 items-center rounded-lg px-3 text-lg md:my-0 md:min-h-0 md:whitespace-nowrap md:py-2 md:text-base"
            :class="
              isActivePath(route.path, subLink.link?.url?.path)
                ? SUBMENU_ITEM_CURRENT
                : SUBMENU_ITEM_HOVER
            "
          >
            <PageHeaderMenuLabel
              :label="subLink.link.label"
              :current="isActivePath(route.path, subLink.link?.url?.path)"
            />
          </VuepalLink>
        </li>
      </ul>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useEventListener } from '@vueuse/core'
import {
  isActivePath,
  MENU_ITEM_CURRENT,
  MENU_ITEM_HOVER,
  SUBMENU_ITEM_CURRENT,
  SUBMENU_ITEM_HOVER,
} from '~/helpers/navigation'

const props = defineProps<{
  linkIndex: number
}>()

const data = await useInitData()
const menuLinks = data.value.mainMenuLinks
const link = menuLinks[props.linkIndex]!
const route = useRoute()

// The parent stays marked on its own page and on any of its sub-pages.
const isGroupActive = computed(
  () =>
    isActivePath(route.path, link.link.url?.path) ||
    link.subtree.some((sub) => isActivePath(route.path, sub.link?.url?.path)),
)

const parentNeedsPhoneLink =
  !!link.link.url?.path &&
  !link.subtree.some((sub) => sub.link?.url?.path === link.link.url?.path)

const isParentActive = computed(() =>
  isActivePath(route.path, link.link.url?.path),
)

const { isLessThanMd } = useViewport()
const { $texts } = useEasyTexts()
const submenuId = useId()
const subtreeOpen = ref(false)
const group = ref<HTMLElement | null>(null)
const submenu = ref<HTMLElement | null>(null)
const toggleButton = ref<HTMLButtonElement | null>(null)
const phoneToggle = ref<HTMLButtonElement | null>(null)

const visibleToggle = () =>
  isLessThanMd.value ? phoneToggle.value : toggleButton.value

// A tap also fires pointerenter just before its click, which would open the
// dropdown and let the click close it again, so only a mouse opens on hover.
const menuHoverOpen = function (event: PointerEvent) {
  if (event.pointerType === 'mouse' && !isLessThanMd.value) {
    subtreeOpen.value = true
  }
}

// With keyboard focus inside, the pointer leaving would make the dropdown
// inert under it and drop focus to the body; it closes when focus leaves
// instead. A mouse click also focuses the toggle, but without :focus-visible,
// so a dropdown opened by a click still closes when the mouse leaves.
const menuHoverClose = function (event: PointerEvent) {
  if (event.pointerType !== 'mouse') {
    return
  }
  const focused = document.activeElement
  const hasKeyboardFocus =
    !!focused?.matches(':focus-visible') && !!group.value?.contains(focused)
  if (!isLessThanMd.value && !hasKeyboardFocus) {
    subtreeOpen.value = false
  }
}

// On phones the links are part of the menu, so only a desktop dropdown closes
// when the pointer or focus goes elsewhere.
const clickAway = () => {
  if (subtreeOpen.value && !isLessThanMd.value) {
    subtreeOpen.value = false
  }
}

watch(
  () => route.path,
  () => {
    subtreeOpen.value = false
  },
)

// On phones the group opens with the menu when the current page is in it.
watch(useMainMenuOpen(), (menuOpen) => {
  if (menuOpen && isLessThanMd.value && isGroupActive.value) {
    subtreeOpen.value = true
  }
})

// Each side of the breakpoint shows its own toggle, and a dropdown open on
// desktop is a different thing from the phone list. The watcher runs before
// the DOM changes, while focus is still where it was.
const menuToggleFocusRequests = useMainMenuToggleFocusRequests()
watch(isLessThanMd, async (isPhone) => {
  const focusWasInGroup = !!group.value?.contains(document.activeElement)
  subtreeOpen.value = false
  if (!focusWasInGroup) {
    return
  }
  if (isPhone) {
    // On phones the menu is hidden until it is opened, so focus goes to the
    // button that opens it.
    menuToggleFocusRequests.value++
    return
  }
  await nextTick()
  toggleButton.value?.focus()
})

async function closeAndFocusToggle(event: Event) {
  if (!subtreeOpen.value) {
    return
  }
  // Escape closes only the submenu, not the whole phone menu.
  event.stopPropagation()
  // Focus has to leave links that are about to be hidden. Escape pressed on a
  // toggle or the parent link leaves focus where it is.
  const focusIsInSubmenu = !!submenu.value?.contains(
    event.target as Node | null,
  )
  subtreeOpen.value = false
  if (focusIsInSubmenu) {
    await nextTick()
    visibleToggle()?.focus()
  }
}

// WCAG 1.4.13: a dropdown opened by hover has to be dismissible without
// moving the pointer. Escape pressed inside the group stops at
// closeAndFocusToggle, so this only sees it when focus is elsewhere.
useEventListener(
  () => (subtreeOpen.value && !isLessThanMd.value ? window : null),
  'keydown',
  (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      subtreeOpen.value = false
    }
  },
)

// Only focus moving to another element closes the dropdown. A click on its
// empty area blurs to nothing, and click-away handles real clicks outside.
function onFocusOut(event: FocusEvent) {
  const next = event.relatedTarget as Node | null
  if (next && !group.value?.contains(next)) {
    clickAway()
  }
}
</script>
