<template>
  <li class="relative flex flex-col gap-3">
    <div v-blokkli-droppable:field_image>
      <VuepalLink
        v-if="image && href && !hasText(title) && !isEditing"
        :to="href"
        class="block"
      >
        <MediaImage
          v-bind="image"
          :image-style="imageStyle"
          img-class="rounded-[18px]"
          hide-caption
        />
      </VuepalLink>
      <MediaImage
        v-else-if="image"
        v-bind="image"
        :image-style="imageStyle"
        img-class="rounded-[18px]"
        hide-caption
      />
    </div>
    <component
      :is="grid.itemHeading"
      v-if="hasText(title) || isEditing"
      v-blokkli-editable:field_title
      class="text-2xl font-bold"
    >
      <!-- The title link covers the whole item, so the image is clickable without a second tab stop. -->
      <VuepalLink
        v-if="href && !isEditing"
        :to="href"
        class="after:absolute after:inset-0 after:content-['']"
      >
        {{ title }}
      </VuepalLink>
      <template v-else>{{ title }}</template>
    </component>
    <div
      v-if="text || isEditing"
      ref="content"
      v-blokkli-editable:field_text
      class="ck-content hyphens-auto lg:hyphens-none"
      :class="{ 'relative z-10': href }"
      v-html="text"
    />
    <p v-if="image?.copyright" class="text-sm text-gray-600">
      &copy; {{ image.copyright }}
    </p>
  </li>
</template>

<script lang="ts" setup>
import type { ParagraphImageGridItemFragment } from '#graphql-operations'
import { IMAGE_GRID, type ImageGridContext } from '~/composables/imageGrid'
import { hasText } from '~/helpers/text'

const props = defineProps<{
  title?: ParagraphImageGridItemFragment['title']
  text?: ParagraphImageGridItemFragment['text']
  image?: ParagraphImageGridItemFragment['image']
  link?: ParagraphImageGridItemFragment['link']
}>()

defineBlokkli({
  bundle: 'image_grid_item',
})

const isEditing = import.meta.blokkliEditing

const grid = inject(
  IMAGE_GRID,
  computed<ImageGridContext>(() => ({ shape: 'original', itemHeading: 'h3' })),
)

const href = computed(() => props.link?.uri?.path || '')

// At most half the content width from the small breakpoint on.
const originalStyle = defineImageStyle({
  type: 'sizes',
  sizes: { xs: 640, sm: 768, md: 680 },
})
const landscapeStyle = defineImageStyle({
  type: 'sizes',
  aspectRatio: 3 / 2,
  sizes: { xs: 640, sm: 768, md: 680 },
})
const squareStyle = defineImageStyle({
  type: 'sizes',
  aspectRatio: 1,
  sizes: { xs: 640, sm: 768, md: 680 },
})

const imageStyle = computed(() => {
  if (grid.value.shape === 'landscape') {
    return landscapeStyle
  }
  if (grid.value.shape === 'square') {
    return squareStyle
  }
  return originalStyle
})

const content = ref<HTMLElement | null>(null)

useScrollableTables(content, {
  breakout: false,
  enabled: !import.meta.blokkliEditing,
  content: () => props.text,
})
</script>
