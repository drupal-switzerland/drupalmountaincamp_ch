<template>
  <div class="container" :class="spacingClassList">
    <h2
      v-if="hasText(title) || isEditing"
      v-blokkli-editable:field_title
      class="mb-8 text-3xl lg:text-4xl"
    >
      {{ title }}
    </h2>
    <BlokkliField
      :list="paragraphs"
      name="field_content"
      tag="ul"
      class="grid gap-8"
      :class="columnClassList"
    />
  </div>
</template>

<script lang="ts" setup>
import type { ParagraphImageGridFragment } from '#graphql-operations'
import { IMAGE_GRID, type ImageGridShape } from '~/composables/imageGrid'
import { hasText } from '~/helpers/text'

const props = defineProps<{
  title?: ParagraphImageGridFragment['title']
  paragraphs?: ParagraphImageGridFragment['paragraphs']
}>()

const isEditing = import.meta.blokkliEditing

const { options } = defineBlokkli({
  bundle: 'image_grid',
  propsFieldMapping: {
    title: { type: 'editable', name: 'field_title' },
    paragraphs: { type: 'field', name: 'field_content' },
  },
  editor: {
    editTitle: (el) => el.querySelector('h2')?.textContent,
  },
  globalOptions: ['spacing'],
  options: {
    columns: {
      type: 'radios',
      label: 'Columns',
      default: '3',
      options: {
        '2': '2',
        '3': '3',
        '4': '4',
      },
    },
    shape: {
      type: 'radios',
      label: 'Image shape',
      default: 'original',
      options: {
        original: 'Original',
        landscape: 'Landscape',
        square: 'Square',
      },
    },
  },
})

provide(
  IMAGE_GRID,
  computed(() => ({
    shape: options.value.shape as ImageGridShape,
    // Without a grid title the item titles are the first headings below the page title.
    itemHeading: hasText(props.title) ? 'h3' : 'h2',
  })),
)

const columnClassList = computed(() => {
  if (options.value.columns === '2') {
    return ['sm:grid-cols-2']
  }
  if (options.value.columns === '4') {
    return ['sm:grid-cols-2', 'lg:grid-cols-4']
  }
  return ['sm:grid-cols-2', 'lg:grid-cols-3']
})

const spacingClassList = computed(() => {
  if (options.value.spacing === 'small') {
    return ['py-6', 'lg:py-10']
  }
  if (options.value.spacing === 'large') {
    return ['py-12', 'lg:py-20']
  }
  return []
})
</script>
