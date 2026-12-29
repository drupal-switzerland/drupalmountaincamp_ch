<template>
  <!-- Fills the first screen, so the page below starts after a scroll. -->
  <section
    aria-labelledby="home-hero-title"
    class="home-hero-screen relative flex flex-col md:bg-primary-100"
  >
    <div
      class="on-dark home-hero relative isolate flex flex-1 flex-col overflow-hidden text-white"
    >
      <!-- This block and the one under the theme line grow by the same
           amount, so a taller screen adds as much navy above the badge as
           below the lead. -->
      <div
        class="container !my-0 flex grow flex-col items-center justify-end gap-4 pt-6 text-center xs:gap-5 xs:pt-12"
      >
        <p class="text-xl font-medium text-primary-100">
          {{ $texts('hero.badge', '10 years of community') }}
        </p>
        <h1
          id="home-hero-title"
          v-blokkli-editable:title
          class="max-w-full text-[length:min(2.875rem,12.5vw)] leading-none [text-wrap:balance] xs:text-6xl md:text-7xl lg:text-8xl"
        >
          {{ titleParts.name }}
          <span v-if="titleParts.year" class="text-primary-200">
            {{ titleParts.year }}
          </span>
        </h1>
        <ThemeLine class="text-3xl xs:text-5xl md:text-6xl lg:text-[5rem]" />
      </div>
      <!-- Everything under the theme line: the box the blue rises in. -->
      <div class="relative flex grow flex-col">
        <span class="home-hero-rise" aria-hidden="true" />
        <span class="home-hero-horizon" aria-hidden="true" />
        <!-- Flex, so the lead's top margin stays inside and the blue starts at the title. -->
        <div
          class="home-hero-body container !my-0 flex grow flex-col pb-[var(--home-hero-pad)]"
        >
          <!-- Rich text so editors can add Button / Button (outline) links. -->
          <div
            v-if="lead"
            v-blokkli-editable:field_lead
            class="ck-content is-small home-hero-lead mx-auto mt-5 max-w-2xl text-center text-xl xs:mt-6 md:text-2xl"
            v-html="lead"
          />
        </div>
        <BrandRidge
          mirrored
          class="relative z-[-1] mt-[calc(var(--home-hero-overlap)*-1)]"
        />
      </div>
    </div>

    <!-- From md it sits on the ridge's snow; the section's ice continues it below. -->
    <div
      class="relative z-[1] bg-primary-100 text-primary-500 md:mt-[-4.4vw] md:bg-transparent"
    >
      <div
        class="container !my-0 flex flex-col gap-x-6 gap-y-2 pb-2 pt-6 sm:flex-row sm:flex-wrap sm:items-center md:gap-x-8 md:pt-0 lg:gap-x-14"
      >
        <p v-for="fact in facts" :key="fact" class="home-fact">{{ fact }}</p>
        <TicketsButton class="ticket-button mt-2 sm:ms-auto sm:mt-0">
          {{ $texts('edition.tickets', 'Get tickets') }}
        </TicketsButton>
      </div>
    </div>
  </section>
</template>

<script lang="ts" setup>
const props = defineProps<{
  title?: string
  lead?: string
}>()

const { $texts } = useEasyTexts()

const facts = computed(() => [
  $texts('edition.dates', 'March 2–4, 2027'),
  $texts('edition.venueShort', 'Davos Congress Centre'),
  $texts('edition.number', 'Our 6th edition'),
])

// "Mountain Camp 2027" renders the trailing year in the accent colour.
const titleParts = computed(() => {
  const title = props.title ?? ''
  const match = title.match(/^(.*\S)\s+(\d{4})$/)
  return match
    ? { name: match[1], year: match[2] }
    : { name: title, year: undefined }
})
</script>
