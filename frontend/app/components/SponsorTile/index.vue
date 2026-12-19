<template>
  <component
    :is="href ? 'a' : 'div'"
    :href="href || undefined"
    :target="href ? '_blank' : undefined"
    :rel="href ? 'sponsored noopener' : undefined"
    :aria-describedby="href ? describedBy : undefined"
    class="flex items-center justify-center"
    :class="[shapeClass, tileClass]"
    :style="tileStyle"
  >
    <template v-if="image || icon">
      <!-- The logo is decorative; the sponsor name below names the tile. -->
      <span
        class="block size-full"
        :style="isBare ? undefined : { maxWidth: maxLogoWidth }"
        aria-hidden="true"
      >
        <img
          v-if="image"
          :src="toDrupalFilePath(image.urlPath)"
          :srcset="srcset || undefined"
          :sizes="srcset ? maxLogoWidth : undefined"
          :width="intrinsicSize?.width"
          :height="intrinsicSize?.height"
          alt=""
          class="size-full object-contain"
          loading="lazy"
        />
        <MediaIcon v-else-if="icon" v-bind="icon" class="size-full" />
      </span>
      <span class="sr-only">{{ sponsor.title }}</span>
    </template>
    <span
      v-else
      class="min-w-0 break-words text-center font-bold"
      :class="isDark ? 'text-white' : 'text-primary-500'"
    >
      {{ sponsor.title }}
    </span>
  </component>
</template>

<script lang="ts" setup>
import type { NodeSponsorFragment } from '#graphql-operations'
import { type LogoBox, logoSrcset } from '~/helpers/sponsors'
import { toDrupalFilePath } from '~/helpers/drupalFiles'

const props = defineProps<{
  sponsor: NodeSponsorFragment
  box: LogoBox
  tileClass?: string
  describedBy?: string
  pill?: boolean
}>()

const href = computed(() => props.sponsor.link?.uri?.path)
// Side padding of a padded tile (px-4 on each side), added back to the logo
// width when a navy tile drops its padding.
const TILE_SIDE_PADDING = 32
// Side padding and border of a pill.
const PILL_SIDE_PADDING = 70
const background = computed(() => props.sponsor.logoBackground)
const isDark = computed(() =>
  ['dark', 'navy', 'midnight'].includes(background.value ?? ''),
)
// A navy logo box blends into a tile of the same colour, so the logo runs to
// the tile's edge: its own navy margin is the padding.
const fillsTile = computed(() => background.value === 'navy')
// A logo with its own background is the tile itself.
const isBare = computed(
  () => background.value === 'none' && !!(image.value || icon.value),
)
const shapeClass = computed(() => {
  if (isBare.value) {
    return [
      'mx-auto overflow-hidden',
      props.pill ? 'rounded-full' : 'rounded-xl',
    ]
  }
  if (props.pill) {
    return [
      'gradient-border rounded-full',
      fillsTile.value ? 'overflow-hidden px-4 py-1' : 'px-8 py-4',
      {
        dark: '[--gradient-fill:linear-gradient(theme(colors.gray.900),theme(colors.gray.900))]',
        navy: '[--gradient-fill:linear-gradient(#03163d,#03163d)]',
        midnight: '[--gradient-fill:linear-gradient(#09132e,#09132e)]',
      }[background.value ?? ''] ?? '',
    ]
  }
  return [
    'rounded-xl border shadow-[0_2px_6px_rgba(18,40,95,0.12)]',
    fillsTile.value ? 'overflow-hidden p-0' : 'px-4 py-3',
    {
      dark: 'border-gray-900 bg-gray-900',
      navy: 'border-[#03163d] bg-[#03163d]',
      midnight: 'border-[#09132e] bg-[#09132e]',
    }[background.value ?? ''] ?? 'border-primary-500/25 bg-white',
  ]
})
const media = computed(() => props.sponsor.logo?.first?.entity)

const image = computed(() => {
  const entity = media.value
  const wide = entity && 'image' in entity ? entity.image?.wide : null
  return wide?.urlPath ? wide : null
})

// The logo renders far below the wide derivative's 1090px, so the browser
// picks between the derivatives by the rendered width.
const srcset = computed(() => {
  const entity = media.value
  const file = entity && 'image' in entity ? entity.image : null
  return file ? logoSrcset([file.large, file.wide], toDrupalFilePath) : ''
})

const icon = computed(() => {
  const entity = media.value
  return entity && 'svg' in entity ? entity : null
})

// Every logo tile of a tier is the same height. A name without a logo may grow
// its tile, so enlarged text is never cut off.
const tileStyle = computed(() => {
  if (isBare.value) {
    return bareStyle.value
  }
  const height = `${props.box.height}px`
  return image.value || icon.value ? { height } : { minHeight: height }
})

const intrinsicSize = computed(() => {
  const source = image.value
  return source?.width && source.height
    ? { width: source.width, height: source.height }
    : null
})

// The full tile height at the logo's own shape, or less when that would be
// wider than the tiles next to it.
const bareStyle = computed(() => {
  const { maxWidth, height } = props.box
  const tileWidth =
    maxWidth + (props.pill ? PILL_SIDE_PADDING : TILE_SIDE_PADDING)
  const size = intrinsicSize.value ?? { width: tileWidth, height }
  const ratio = size.width / size.height
  return {
    width: `${Math.min(tileWidth, Math.round(height * ratio))}px`,
    maxWidth: '100%',
    aspectRatio: `${size.width} / ${size.height}`,
  }
})

// Keeps a logo small in a tile that stretches with its column.
const maxLogoWidth = computed(() => {
  if (isBare.value) {
    return bareStyle.value.width
  }
  const extra = fillsTile.value ? TILE_SIDE_PADDING : 0
  return `${props.box.maxWidth + extra}px`
})
</script>
