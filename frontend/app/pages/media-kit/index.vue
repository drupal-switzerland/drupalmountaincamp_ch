<template>
  <div>
    <PageHero :title="MEDIA_KIT_TITLE">
      <template #lead>
        <p>{{ MEDIA_KIT_DESCRIPTION }}</p>
      </template>
    </PageHero>

    <div class="snow-blocks pb-16 text-primary-500 md:text-lg">
      <div class="container">
        <nav :aria-label="JUMP_LABEL">
          <ul class="flex flex-wrap gap-x-6 gap-y-2 font-bold">
            <li v-for="section in SECTIONS" :key="section.id">
              <a :href="`#${section.id}`" class="link underline">
                {{ section.title }}
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <section id="logos" class="container" aria-labelledby="logos-title">
        <h2 id="logos-title" :class="H2">Logos</h2>
        <p :class="INTRO">
          Use the logo as it is. Keep free space around it, at least the height
          of one letter. Do not recolour, stretch or rotate it.
        </p>
        <ul :class="GRID">
          <MediaKitItem v-for="item in LOGOS" :key="item.title" v-bind="item" />
        </ul>
      </section>

      <section id="pictures" class="container" aria-labelledby="pictures-title">
        <h2 id="pictures-title" :class="H2">Pictures for LinkedIn and posts</h2>
        <p :class="INTRO">
          Ready to upload. The LinkedIn sizes are twice what LinkedIn asks for,
          so they stay sharp.
        </p>
        <ul :class="GRID">
          <MediaKitItem
            v-for="item in PICTURES"
            :key="item.title"
            v-bind="item"
          />
        </ul>
      </section>

      <section id="speakers" class="container" aria-labelledby="speakers-title">
        <h2 id="speakers-title" :class="H2">Speakers and sponsors</h2>
        <p :class="INTRO">
          The pictures from our posts, to share or to reuse. All speakers and
          sponsors are on the
          <NuxtLink to="/speakers" class="link underline">speakers</NuxtLink>
          and
          <NuxtLink to="/sponsors" class="link underline">sponsors</NuxtLink>
          pages.
        </p>
        <h3 :class="H3SECTION">Speakers</h3>
        <ul :class="GRID">
          <MediaKitItem
            v-for="item in SPEAKERS"
            :key="item.title"
            v-bind="item"
            heading-tag="h4"
          />
        </ul>
        <h3 :class="H3SECTION">Sponsors</h3>
        <ul :class="GRID">
          <MediaKitItem
            v-for="item in SPONSORS"
            :key="item.title"
            v-bind="item"
            heading-tag="h4"
          />
        </ul>
      </section>

      <section
        id="backgrounds"
        class="container"
        aria-labelledby="backgrounds-title"
      >
        <h2 id="backgrounds-title" :class="H2">Empty post backgrounds</h2>
        <p :class="INTRO">
          One for each kind of post, with the logo and no text. Add your own
          text and pictures on top. Square, 2400 x 2400.
        </p>
        <ul :class="GRID">
          <MediaKitItem
            v-for="item in EMPTY_BACKGROUNDS"
            :key="item.title"
            v-bind="item"
          />
        </ul>
      </section>

      <section id="qr-codes" class="container" aria-labelledby="qr-title">
        <h2 id="qr-title" :class="H2">QR codes</h2>
        <p :class="INTRO">For slides, posters and flyers.</p>
        <ul :class="GRID">
          <MediaKitItem
            v-for="item in QR_CODES"
            :key="item.title"
            v-bind="item"
          />
        </ul>
      </section>

      <section id="colours" class="container" aria-labelledby="colours-title">
        <h2 id="colours-title" :class="H2">Colours</h2>
        <p :class="INTRO">
          Navy is the colour for text. Ice, lilac and tint are backgrounds with
          navy text.
        </p>
        <ul class="grid gap-6 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          <li
            v-for="colour in COLOURS"
            :key="colour.hex"
            class="flex flex-col gap-1 rounded-[18px] border border-primary-100 bg-white p-5"
          >
            <span
              class="mb-2 block h-20 rounded-xl border border-primary-500/20 forced-color-adjust-none"
              :class="colour.swatch"
              aria-hidden="true"
            />
            <strong>{{ colour.name }}</strong>
            <code>{{ colour.hex }}</code>
            <span class="text-base">{{ colour.use }}</span>
          </li>
        </ul>
      </section>

      <section id="fonts" class="container" aria-labelledby="fonts-title">
        <h2 id="fonts-title" :class="H2">Fonts</h2>
        <ul :class="GRID">
          <li :class="CARD">
            <p class="font-heading text-4xl font-bold">ZT Gatha</p>
            <p>Headings and the name of the camp, in bold and semibold.</p>
          </li>
          <li :class="CARD">
            <p class="text-4xl font-bold">Source Sans 3</p>
            <p>All other text.</p>
          </li>
        </ul>
      </section>

      <section id="facts" class="container" aria-labelledby="facts-title">
        <h2 id="facts-title" :class="H2">Facts</h2>
        <div class="grid gap-6 lg:grid-cols-2">
          <dl :class="CARD">
            <div v-for="fact in FACTS" :key="fact.term">
              <dt class="text-base font-bold text-primary-400">
                {{ fact.term }}
              </dt>
              <dd>
                {{ fact.text }}
                <a
                  v-if="fact.link"
                  :href="fact.link.href"
                  class="link underline"
                >
                  {{ fact.link.text }}
                </a>
              </dd>
            </div>
          </dl>
          <div class="flex flex-col gap-6">
            <div :class="CARD">
              <h3 :class="H3">Program at a glance</h3>
              <dl class="flex flex-col gap-3">
                <div v-for="day in PROGRAMME" :key="day.day">
                  <dt class="font-bold">{{ day.day }}</dt>
                  <dd v-for="item in day.items" :key="item">{{ item }}</dd>
                </div>
              </dl>
              <p class="text-base">
                The schedule is a draft and can change. The current one is on
                the
                <NuxtLink to="/program" class="link underline"
                  >program page</NuxtLink
                >.
              </p>
            </div>
            <div :class="CARD">
              <h3 :class="H3">Taglines</h3>
              <ul class="list-disc pl-5">
                <li v-for="tagline in TAGLINES" :key="tagline">
                  {{ tagline }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="texts" class="container" aria-labelledby="texts-title">
        <h2 id="texts-title" :class="H2">Texts</h2>
        <p :class="INTRO">Copy them as they are, or shorten them.</p>
        <div class="grid gap-6 lg:grid-cols-2">
          <div class="flex flex-col gap-6">
            <div :class="CARD">
              <h3 :class="H3">One sentence</h3>
              <p>{{ TEXT_ONE_LINE }}</p>
            </div>
            <div :class="CARD">
              <h3 :class="H3">Short</h3>
              <p>{{ TEXT_SHORT }}</p>
            </div>
          </div>
          <div :class="CARD">
            <h3 :class="H3">Longer</h3>
            <p v-for="paragraph in TEXT_LONG" :key="paragraph">
              {{ paragraph }}
            </p>
          </div>
        </div>
      </section>

      <section id="contact" class="container" aria-labelledby="contact-title">
        <h2 id="contact-title" :class="H2">Contact and more</h2>
        <div class="grid gap-6 lg:grid-cols-3">
          <div :class="CARD">
            <h3 :class="H3">Contact</h3>
            <p>
              Questions, interviews, or a picture in another size:
              <a :href="`mailto:${CONTACT_EMAIL}`" class="link underline">{{
                CONTACT_EMAIL
              }}</a>
            </p>
          </div>
          <div :class="CARD">
            <h3 :class="H3">More on this site</h3>
            <ul class="flex flex-col gap-1">
              <li v-for="link in PAGE_LINKS" :key="link.href">
                <NuxtLink :to="link.href" class="link underline">
                  {{ link.text }}
                </NuxtLink>
              </li>
            </ul>
          </div>
          <div :class="CARD">
            <h3 :class="H3">Agentic Mountain Camp</h3>
            <p>
              <a :href="AGENTIC_URL" class="link underline"
                >Agentic Mountain Camp</a
              >
              is part of Mountain Camp 2027. It has its own logo, pictures and
              texts.
            </p>
            <p>
              <a :href="AGENTIC_MEDIA_KIT_URL" class="link underline"
                >Agentic Mountain Camp media kit</a
              >
            </p>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script lang="ts" setup>
import {
  AGENTIC_MEDIA_KIT_URL,
  AGENTIC_URL,
  COLOURS,
  CONTACT_EMAIL,
  EMPTY_BACKGROUNDS,
  FACTS,
  LOGOS,
  MEDIA_KIT_DESCRIPTION,
  MEDIA_KIT_PATH,
  MEDIA_KIT_TITLE,
  PAGE_LINKS,
  PICTURES,
  PROGRAMME,
  QR_CODES,
  SECTIONS,
  SPEAKERS,
  SPONSORS,
  TAGLINES,
  TEXT_LONG,
  TEXT_ONE_LINE,
  TEXT_SHORT,
} from '~/helpers/mediaKit'
import { canonicalPageUrl } from '~/helpers/pagination'
import { SITE_NAME, shareMeta } from '~/helpers/site'

const JUMP_LABEL = 'On this page'
const H2 = 'mb-3 mt-12 scroll-mt-28 text-4xl lg:text-5xl'
const H3 = 'text-2xl'
const H3SECTION = 'mb-4 mt-8 text-3xl'
const INTRO = 'mb-6 max-w-2xl'
const GRID = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3'
const CARD =
  'flex flex-col gap-3 rounded-[18px] border border-primary-100 bg-white p-6'
const FIRST_PAGE = 1

defineOptions({
  name: 'PageMediaKit',
})

definePageMeta({
  name: 'media-kit',
})

const origin = useSiteOrigin()
const share = computed(() =>
  shareMeta({
    origin: origin.value,
    url: canonicalPageUrl(origin.value, MEDIA_KIT_PATH, FIRST_PAGE),
    title: MEDIA_KIT_TITLE,
    description: MEDIA_KIT_DESCRIPTION,
  }),
)
useHead({
  title: `${MEDIA_KIT_TITLE} | ${SITE_NAME}`,
  link: [{ rel: 'canonical', href: () => share.value.ogUrl }],
})
useSeoMeta({
  description: () => share.value.ogDescription,
  ogSiteName: () => share.value.ogSiteName,
  ogType: () => share.value.ogType,
  ogUrl: () => share.value.ogUrl,
  ogTitle: () => share.value.ogTitle,
  ogDescription: () => share.value.ogDescription,
  ogImage: () => share.value.ogImage,
  twitterCard: () => share.value.twitterCard,
})

// The page has no Drupal node, so the hero shows its own "Home" trail.
setBreadcrumbLinks(null)
setPageHasHero(true)
setLanguageLinksFromRoute(null)
await renderPageDependencies()
</script>
