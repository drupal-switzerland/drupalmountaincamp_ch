<template>
  <component
    :is="href ? 'a' : 'div'"
    :href="href || undefined"
    :target="href ? '_blank' : undefined"
    :rel="href ? 'sponsored noopener' : undefined"
    :aria-describedby="href ? describedBy : undefined"
    class="flex items-center justify-center"
    :class="[shapeClass, tileClass]"
  >
    <template v-if="image || icon">
      <!-- The logo is decorative; the sponsor name below names the tile. -->
      <span class="block" :style="logoStyle" aria-hidden="true">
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
      class="text-center font-bold"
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
const background = computed(() => props.sponsor.logoBackground)
const isDark = computed(() =>
  ['dark', 'navy', 'midnight'].includes(background.value ?? ''),
)
// A navy logo box blends into a tile of the same colour, so the logo runs to
// the tile's edge: its own navy margin is the padding.
const fillsTile = computed(() => background.value === 'navy')
const shapeClass = computed(() => {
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

// Also the <img>'s width and height, so the browser knows its ratio before
// the file loads.
const intrinsicSize = computed(() => {
  const source = image.value ?? icon.value?.svg?.first
  return source?.width && source.height
    ? { width: source.width, height: source.height }
    : null
})

const maxLogoWidth = computed(
  () => `${props.box.maxWidth + (fillsTile.value ? TILE_SIDE_PADDING : 0)}px`,
)

// Every logo takes the tile's full width; its height follows its shape, so
// the tile grows to fit it. The cap keeps a logo small in a tile that
// stretches with its column.
const logoStyle = computed(() => {
  const size = intrinsicSize.value
  // Drupal stores no dimensions for SVG uploads; the SVG then scales to fit
  // the box and keeps its own aspect ratio.
  if (!size) {
    return {
      width: '100%',
      maxWidth: maxLogoWidth.value,
      height: `${props.box.maxHeight}px`,
    }
  }
  return {
    width: '100%',
    maxWidth: maxLogoWidth.value,
    aspectRatio: `${size.width} / ${size.height}`,
  }
})
</script>
