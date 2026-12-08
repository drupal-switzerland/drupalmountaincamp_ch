<template>
  <li
    class="flex flex-col gap-3 rounded-[18px] border border-primary-100 bg-white p-5"
    :class="{ 'sm:col-span-full': wide }"
  >
    <div
      class="grid place-items-center overflow-hidden rounded-xl"
      :class="PREVIEW_CLASSES[background]"
    >
      <img
        :src="kitFileUrl(preview)"
        :alt="alt"
        :width="width"
        :height="height"
        loading="lazy"
        class="h-auto max-w-full"
        :class="{ 'w-40 rounded-lg': square }"
      />
    </div>
    <component :is="headingTag" class="text-2xl text-primary-500">
      {{ title }}
    </component>
    <p>{{ text }}</p>
    <ul class="mt-auto flex flex-wrap gap-x-6 gap-y-1 font-bold">
      <li v-for="item in files" :key="item.file">
        <a :href="kitFileUrl(item.file)" download class="link underline">
          {{ item.label }}<span class="sr-only">, {{ title }}</span>
        </a>
      </li>
    </ul>
  </li>
</template>

<script lang="ts" setup>
import { kitFileUrl, type KitItem, type KitPreview } from '~/helpers/mediaKit'

withDefaults(defineProps<KitItem & { headingTag?: 'h3' | 'h4' | 'h5' }>(), {
  headingTag: 'h3',
  wide: false,
  square: false,
})

const PREVIEW_CLASSES: Record<KitPreview, string> = {
  navy: 'min-h-44 bg-brand-navy p-6',
  light: 'min-h-44 bg-brand-tint p-6',
  flush: 'border border-primary-100',
}
</script>
