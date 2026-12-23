<template>
  <div>
    <PageHero :title="MEDIA_KIT_TITLE">
      <template #lead>
        <p>{{ MEDIA_KIT_DESCRIPTION }}</p>
      </template>
    </PageHero>

    <div class="snow-blocks pb-16 text-primary-500 md:text-lg">
      <div
        class="container grid grid-cols-1 gap-6 pt-8 lg:grid-cols-[13rem_1fr] lg:gap-12"
      >
        <nav
          :aria-label="JUMP_LABEL"
          class="sticky top-[var(--page-header-height)] z-10 -mx-4 flex self-start overflow-x-auto bg-brand-ice py-2 pl-4 pr-14 [mask-image:linear-gradient(to_left,transparent,#000_2.5rem)] [scrollbar-width:none] lg:top-28 lg:mx-0 lg:block lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto lg:bg-transparent lg:px-0 lg:[mask-image:none] lg:[scrollbar-width:auto] [&::-webkit-scrollbar]:hidden lg:[&::-webkit-scrollbar]:block"
        >
          <div
            v-for="group in SECTION_GROUPS"
            :key="group.id"
            class="contents lg:mb-5 lg:block"
          >
            <p class="hidden font-heading text-2xl lg:block">
              {{ group.title }}
            </p>
            <ul class="contents lg:mt-1 lg:flex lg:flex-col lg:gap-1">
              <li
                v-for="section in group.sections"
                :key="section.id"
                class="inline-block flex-none pr-4 lg:pr-0"
              >
                <a
                  :href="`#${section.id}`"
                  class="whitespace-nowrap text-base underline-offset-4 hover:underline"
                  :class="{
                    'font-bold text-brand-blue underline underline-offset-4':
                      activeId === section.id,
                  }"
                  :aria-current="activeId === section.id ? 'true' : undefined"
                >
                  {{ section.title }}
                </a>
              </li>
            </ul>
          </div>
        </nav>
        <div class="min-w-0">
          <section id="identity" aria-labelledby="identity-title">
            <h2 id="identity-title" :class="H2">Identity</h2>

            <section id="logos" :class="SHEET" aria-labelledby="logos-title">
              <div>
                <h3 id="logos-title" :class="H3SHEET">Logo</h3>
                <p>
                  Use the logo as it is. Keep free space around it, at least the
                  height of one letter. Do not recolour, stretch or rotate it.
                </p>
              </div>
              <ul :class="GRID_SHEET">
                <MediaKitItem
                  v-for="item in LOGOS"
                  :key="item.title"
                  v-bind="item"
                  heading-tag="h4"
                />
              </ul>
            </section>

            <section
              id="colours"
              :class="SHEET"
              aria-labelledby="colours-title"
            >
              <div>
                <h3 id="colours-title" :class="H3SHEET">Colours</h3>
                <p>
                  Navy is the colour for text. Ice, lilac and tint are
                  backgrounds with navy text.
                </p>
              </div>
              <ul
                class="grid overflow-hidden rounded-[18px] border border-primary-100 xs:grid-cols-2 md:grid-cols-3 xl:grid-cols-6"
              >
                <li
                  v-for="colour in COLOURS"
                  :key="colour.hex"
                  class="flex min-h-40 flex-col justify-end gap-1 p-4 text-base forced-color-adjust-none"
                  :class="colour.swatch"
                >
                  <strong>{{ colour.name }}</strong>
                  <code>{{ colour.hex }}</code>
                  <span>{{ colour.use }}</span>
                </li>
              </ul>
            </section>

            <section id="fonts" :class="SHEET" aria-labelledby="fonts-title">
              <div>
                <h3 id="fonts-title" :class="H3SHEET">Fonts</h3>
                <p>
                  ZT Gatha for headings and the name of the camp, in bold and
                  semibold. Source Sans 3 for all other text.
                </p>
              </div>
              <div class="flex flex-col gap-3">
                <p class="font-heading text-5xl font-bold lg:text-6xl">
                  ZT Gatha
                </p>
                <p class="text-2xl">Source Sans 3</p>
              </div>
            </section>
          </section>

          <section id="words" aria-labelledby="words-title">
            <h2 id="words-title" :class="H2">Words</h2>

            <section
              id="taglines"
              :class="SHEET"
              aria-labelledby="taglines-title"
            >
              <h3 id="taglines-title" :class="H3SHEET">Taglines</h3>
              <ul class="flex flex-col gap-2">
                <li
                  v-for="tagline in TAGLINES"
                  :key="tagline"
                  class="font-heading text-2xl font-medium lg:text-3xl"
                >
                  {{ tagline }}
                </li>
              </ul>
            </section>

            <section id="texts" :class="SHEET" aria-labelledby="texts-title">
              <div>
                <h3 id="texts-title" :class="H3SHEET">Texts</h3>
                <p>Copy them as they are, or shorten them.</p>
              </div>
              <div class="grid gap-6 lg:grid-cols-2">
                <div class="flex flex-col gap-6">
                  <div :class="CARD">
                    <h4 :class="H4">One sentence</h4>
                    <p>{{ TEXT_ONE_LINE }}</p>
                  </div>
                  <div :class="CARD">
                    <h4 :class="H4">Short</h4>
                    <p>{{ TEXT_SHORT }}</p>
                  </div>
                </div>
                <div :class="CARD">
                  <h4 :class="H4">Longer</h4>
                  <p v-for="paragraph in TEXT_LONG" :key="paragraph">
                    {{ paragraph }}
                  </p>
                </div>
              </div>
            </section>

            <section id="facts" :class="SHEET" aria-labelledby="facts-title">
              <h3 id="facts-title" :class="H3SHEET">Facts</h3>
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
                <div :class="CARD">
                  <h4 :class="H4">Program at a glance</h4>
                  <dl class="flex flex-col gap-3">
                    <div v-for="day in PROGRAMME" :key="day.day">
                      <dt class="font-bold">{{ day.day }}</dt>
                      <dd v-for="item in day.items" :key="item">{{ item }}</dd>
                    </div>
                  </dl>
                  <p class="text-base">
                    The schedule is a draft and can change. The current one is
                    on the
                    <NuxtLink to="/program" class="link underline"
                      >program page</NuxtLink
                    >.
                  </p>
                </div>
              </div>
            </section>
          </section>

          <section id="downloads" aria-labelledby="downloads-title">
            <h2 id="downloads-title" :class="H2">Downloads</h2>

            <section id="pictures" aria-labelledby="pictures-title">
              <h3 id="pictures-title" :class="H3">
                Pictures for LinkedIn and posts
              </h3>
              <p :class="INTRO">
                Ready to upload. The LinkedIn sizes are twice what LinkedIn asks
                for, so they stay sharp.
              </p>
              <ul :class="GRID">
                <MediaKitItem
                  v-for="item in PICTURES"
                  :key="item.title"
                  v-bind="item"
                  heading-tag="h4"
                />
              </ul>
            </section>

            <section id="speakers" aria-labelledby="speakers-title">
              <h3 id="speakers-title" :class="H3">Speakers and sponsors</h3>
              <p :class="INTRO">
                The pictures from our posts, to share or to reuse. All speakers
                and sponsors are on the
                <NuxtLink to="/speakers" class="link underline"
                  >speakers</NuxtLink
                >
                and
                <NuxtLink to="/sponsors" class="link underline"
                  >sponsors</NuxtLink
                >
                pages.
              </p>
              <h4 :class="H4GROUP">Speakers</h4>
              <ul :class="GRID">
                <MediaKitItem
                  v-for="item in SPEAKERS"
                  :key="item.title"
                  v-bind="item"
                  heading-tag="h5"
                />
              </ul>
              <h4 :class="H4GROUP">Sponsors</h4>
              <ul :class="GRID">
                <MediaKitItem
                  v-for="item in SPONSORS"
                  :key="item.title"
                  v-bind="item"
                  heading-tag="h5"
                />
              </ul>
            </section>

            <section id="backgrounds" aria-labelledby="backgrounds-title">
              <h3 id="backgrounds-title" :class="H3">Empty post backgrounds</h3>
              <p :class="INTRO">
                One for each kind of post, with the logo and no text. Add your
                own text and pictures on top. Square, 2400 x 2400.
              </p>
              <ul :class="GRID">
                <MediaKitItem
                  v-for="item in EMPTY_BACKGROUNDS"
                  :key="item.title"
                  v-bind="item"
                  heading-tag="h4"
                />
              </ul>
            </section>

            <section id="qr-codes" aria-labelledby="qr-title">
              <h3 id="qr-title" :class="H3">QR codes</h3>
              <p :class="INTRO">For slides, posters and flyers.</p>
              <ul :class="GRID">
                <MediaKitItem
                  v-for="item in QR_CODES"
                  :key="item.title"
                  v-bind="item"
                  heading-tag="h4"
                />
              </ul>
            </section>
          </section>

          <section id="more" aria-labelledby="more-title">
            <h2 id="more-title" :class="H2">More</h2>
            <section id="contact" aria-labelledby="contact-title">
              <h3 id="contact-title" :class="H3">Contact and links</h3>
              <div class="grid gap-6 lg:grid-cols-3">
                <div :class="CARD">
                  <h4 :class="H4">Contact</h4>
                  <p>
                    Questions, interviews, or a picture in another size:
                    <a
                      :href="`mailto:${CONTACT_EMAIL}`"
                      class="link underline"
                      >{{ CONTACT_EMAIL }}</a
                    >
                  </p>
                </div>
                <div :class="CARD">
                  <h4 :class="H4">More on this site</h4>
                  <ul class="flex flex-col gap-1">
                    <li v-for="link in PAGE_LINKS" :key="link.href">
                      <NuxtLink :to="link.href" class="link underline">
                        {{ link.text }}
                      </NuxtLink>
                    </li>
                  </ul>
                </div>
                <div :class="CARD">
                  <h4 :class="H4">Agentic Mountain Camp</h4>
                  <p>
                    <a :href="AGENTIC_URL" class="link underline"
                      >Agentic Mountain Camp</a
                    >
                    is part of Mountain Camp 2027. It has its own logo, pictures
                    and texts.
                  </p>
                  <p>
                    <a :href="AGENTIC_MEDIA_KIT_URL" class="link underline"
                      >Agentic Mountain Camp media kit</a
                    >
                  </p>
                </div>
              </div>
            </section>
          </section>

          <section
            id="drupal-switzerland"
            aria-labelledby="drupal-switzerland-title"
          >
            <h2 id="drupal-switzerland-title" :class="H2">
              Drupal Switzerland
            </h2>
            <section
              id="drupal-switzerland-logos"
              aria-labelledby="drupal-switzerland-logos-title"
            >
              <h3 id="drupal-switzerland-logos-title" :class="H3">Logos</h3>
              <p :class="INTRO">
                The logo of Drupal Switzerland, in the same navy as Mountain
                Camp. Use it as it is, without recolouring, stretching or
                rotating it.
              </p>
              <ul :class="GRID">
                <MediaKitItem
                  v-for="item in DRUPAL_SWITZERLAND_LOGOS"
                  :key="item.title"
                  v-bind="item"
                  heading-tag="h4"
                />
              </ul>
            </section>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import {
  AGENTIC_MEDIA_KIT_URL,
  AGENTIC_URL,
  COLOURS,
  CONTACT_EMAIL,
  DRUPAL_SWITZERLAND_LOGOS,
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
  SECTION_GROUPS,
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
// The heading counts as current while it is in the top fifth below the header.
const ACTIVE_MARGIN = '-112px 0px -80% 0px'

const activeId = ref('')
let observer: IntersectionObserver | undefined
onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries.find((entry) => entry.isIntersecting)
      if (visible) activeId.value = visible.target.id
    },
    { rootMargin: ACTIVE_MARGIN },
  )
  for (const { id } of SECTIONS) {
    const section = document.getElementById(id)
    if (section) observer.observe(section)
  }
})
onBeforeUnmount(() => observer?.disconnect())
const H2 = 'mb-2 mt-16 scroll-mt-28 text-4xl lg:text-5xl'
const H3 = 'mb-3 mt-10 scroll-mt-28 text-3xl'
const H3SHEET = 'mb-3 scroll-mt-28 text-3xl'
const H4 = 'text-2xl'
const H4GROUP = 'mb-4 mt-8 text-2xl'
const INTRO = 'mb-6 max-w-2xl'
const SHEET = 'mt-10 grid scroll-mt-28 gap-6 lg:grid-cols-[15rem_1fr] lg:gap-10'
const GRID = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3'
const GRID_SHEET = 'grid gap-6 sm:grid-cols-2'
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
  robots: 'noindex, follow',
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
