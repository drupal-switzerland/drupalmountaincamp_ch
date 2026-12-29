<template>
  <section
    v-if="pressReleases.length"
    :aria-labelledby="headingId"
    class="news-band bg-primary-50 py-14 lg:py-20"
  >
    <div class="container !my-0 flex flex-col gap-10">
      <div class="flex flex-wrap items-baseline justify-between gap-4">
        <h2 :id="headingId" class="text-4xl md:text-5xl">
          {{ $texts('news.title', 'News') }}
        </h2>
        <VuepalLink :to="NEWS_OVERVIEW_PATH" class="home-link">
          {{ $texts('latestNews.all', 'All news') }}
        </VuepalLink>
      </div>
      <ul class="grid gap-4 sm:grid-cols-3 lg:gap-6">
        <li v-for="pressRelease in pressReleases" :key="pressRelease.uuid">
          <NodePressReleaseCard
            v-bind="pressRelease"
            is-plain
            :image-sizes="CARD_IMAGE_SIZES"
          />
        </li>
      </ul>
    </div>
  </section>
  <p v-else-if="isEditing" class="container text-gray-600">
    Latest news: no published press releases yet.
  </p>
</template>

<script lang="ts" setup>
import type { NodePressReleaseTeaserFragment } from '#graphql-operations'
import { buildImageSizes } from '~/helpers/imageSizes'
import { NEWS_OVERVIEW_PATH } from '~/helpers/navigation'
import { SCREENS } from '~/tailwind/screens'

const LATEST_NEWS_LIMIT = 3

// Width of a card's image. The plain card has no border.
// - Three cards share the container from sm up, with two gaps of 16px, 24px
//   from lg. The container has 16px padding below md, 32px from md, 48px from
//   lg, and is 1380px wide from xl: (1380 - 96 - 48) / 3 = 412.
// - Below sm the image stands beside the text and is cropped at the sides, so
//   it is drawn wider than its 40% of the card.
const CARD_IMAGE_SIZES = buildImageSizes(
  [
    { minWidth: SCREENS.xl, width: '412px' },
    { minWidth: SCREENS.lg, width: 'calc((100vw - 144px) / 3)' },
    { minWidth: SCREENS.md, width: 'calc((100vw - 96px) / 3)' },
    { minWidth: SCREENS.sm, width: 'calc((100vw - 64px) / 3)' },
  ],
  '70vw',
)

defineBlokkliFragment({
  name: 'latest_news',
  label: 'Latest news',
  description: 'The newest press releases, updated automatically.',
})

const { $texts } = useEasyTexts()
const headingId = useId()
const isEditing = import.meta.blokkliEditing

const { data } = await useAsyncData('latest-news', () =>
  useGraphqlQuery('latestNews', { limit: LATEST_NEWS_LIMIT }).then(
    (v) => v.data,
  ),
)

const pressReleases = computed(
  () =>
    data.value?.entityQuery.items?.filter(
      (item): item is NodePressReleaseTeaserFragment => !!item,
    ) ?? [],
)
</script>
