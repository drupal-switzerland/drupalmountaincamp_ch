<template>
  <!-- The hidden bold ::after copy reserves the bold width, so marking the
       current item does not move the items next to it. -->
  <span
    :data-label="label"
    class="inline-flex flex-col after:invisible after:h-0 after:select-none after:overflow-hidden after:font-bold after:content-[attr(data-label)]"
    :class="{ 'font-bold': current }"
  >
    {{ label }}
  </span>
</template>

<script lang="ts" setup>
defineProps<{
  label: string
  current: boolean
}>()
</script>
