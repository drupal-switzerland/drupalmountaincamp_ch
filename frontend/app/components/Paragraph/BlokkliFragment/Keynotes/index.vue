<template>
  <section
    :aria-labelledby="headingId"
    class="keynotes on-dark bg-primary-500 py-14 text-white lg:py-20"
  >
    <div class="container !my-0 flex flex-col gap-6">
      <div
        class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2"
      >
        <h2 :id="headingId" class="text-2xl">
          {{ $texts('keynotes.title', 'Keynote and fireside chat') }}
        </h2>
        <VuepalLink :to="SPEAKERS_PATH" class="home-link">
          {{ $texts('keynotes.all', 'All speakers') }}
        </VuepalLink>
      </div>
      <ul class="grid gap-4 sm:grid-cols-2 sm:gap-8">
        <li
          v-for="speaker in speakers"
          :key="speaker.name"
          class="overflow-hidden rounded-xl bg-white text-primary-500"
        >
          <!-- Decorative: the name is the heading below. -->
          <img
            :src="speakerImage(speaker.image, 1280)"
            :srcset="`${speakerImage(speaker.image, 640)} 640w, ${speakerImage(speaker.image, 1280)} 1280w`"
            :sizes="IMAGE_SIZES"
            alt=""
            width="1280"
            height="800"
            loading="lazy"
            class="h-auto w-full"
          />
          <div class="flex flex-col gap-1 px-5 pb-6 lg:px-8 lg:pb-8">
            <h3 class="text-3xl lg:text-4xl">{{ speaker.name }}</h3>
            <p class="text-lg lg:text-xl">{{ speaker.text }}</p>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { buildImageSizes } from '~/helpers/imageSizes'
import { SPEAKERS_PATH } from '~/helpers/navigation'
import { SCREENS } from '~/tailwind/screens'

defineBlokkliFragment({
  name: 'keynotes',
  label: 'Keynote and fireside chat',
  description:
    'The two main speakers with a link to all speakers. Belongs below the week timeline.',
})

const { $texts } = useEasyTexts()
const headingId = useId()

const speakers = computed(() => [
  {
    name: 'Lena Fuhrimann',
    image: 'lena-fuhrimann',
    text: $texts(
      'keynotes.lena',
      'Keynote: A Practical Guide to Fast and Private LLMs',
    ),
  },
  {
    name: 'Dries Buytaert',
    image: 'dries-buytaert',
    text: $texts(
      'keynotes.dries',
      'Fireside chat with the founder and project lead of Drupal',
    ),
  },
])

const speakerImage = (name: string, width: number) =>
  `/images/home/speaker-${name}-${width}.webp`

// Two cards share the container from sm up, with a 32px gap.
const IMAGE_SIZES = buildImageSizes(
  [
    { minWidth: SCREENS.xl, width: '626px' },
    { minWidth: SCREENS.lg, width: 'calc((100vw - 128px) / 2)' },
    { minWidth: SCREENS.md, width: 'calc((100vw - 96px) / 2)' },
    { minWidth: SCREENS.sm, width: 'calc((100vw - 64px) / 2)' },
  ],
  'calc(100vw - 32px)',
)
</script>
