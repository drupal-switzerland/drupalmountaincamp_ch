<template>
  <footer class="z-10 mt-14">
    <!-- Same on every page: the invitation under a night sky, the ridge, then
         every sponsor tier and the partners in the snow. -->
    <section
      :aria-labelledby="ctaTitleId"
      class="footer-sky on-dark overflow-hidden text-white"
    >
      <div
        class="container relative !my-0 flex flex-col items-start gap-5 pt-14 lg:pt-24"
      >
        <h2 :id="ctaTitleId" class="text-4xl md:text-5xl">
          {{ $texts('edition.title', 'Join us for our 6th edition') }}
        </h2>
        <p class="max-w-[64ch] text-lg">
          {{
            $texts(
              'edition.text',
              'Curious about AI, data sovereignty or the open web? Join the talks, hands-on workshops, lightning talks and BoFs. Come with questions and leave with new ideas.',
            )
          }}
        </p>
        <p class="text-lg font-bold">
          {{ $texts('edition.dates', 'March 2–4, 2027') }},
          {{ $texts('edition.venueShort', 'Davos Congress Centre') }}
        </p>
        <TicketsButton class="ticket-button">
          {{ $texts('edition.tickets', 'Get tickets') }}
        </TicketsButton>
      </div>
      <BrandRidge mirrored class="footer-ridge" />
    </section>
    <div class="bg-primary-100 text-primary-500">
      <Container
        class="relative !my-0 flex flex-col gap-7 pb-16 pt-3 xs:-mt-10"
      >
        <section
          :aria-labelledby="sponsorsTitleId"
          class="flex flex-col gap-6 sm:gap-8"
        >
          <div
            class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2"
          >
            <h2 :id="sponsorsTitleId" class="text-4xl md:text-5xl">
              {{ $texts('sponsors.label', 'Sponsors 2027') }}
            </h2>
            <VuepalLink :to="SPONSORSHIP_PATH" class="home-link">
              {{ $texts('sponsors.cta', 'Become a sponsor') }}
            </VuepalLink>
          </div>
          <div
            v-for="tier in sponsorTiers"
            :key="tier.key"
            class="flex flex-col gap-3"
          >
            <h3 class="text-center text-lg">{{ tier.label }}</h3>
            <ul
              class="sponsor-row"
              :class="`is-${tier.key}`"
              :style="{ '--per-row': tier.perRow }"
            >
              <li v-for="sponsor in tier.sponsors" :key="sponsor.uuid">
                <SponsorTile
                  :sponsor
                  :box="tier.box"
                  :described-by="newTabHintId"
                />
              </li>
            </ul>
          </div>
        </section>
        <section
          v-if="partnerGroups.length"
          aria-labelledby="footer-partners-title"
          class="mt-3 flex flex-wrap items-start justify-between gap-x-12 gap-y-7 border-t border-primary-500 pt-7"
        >
          <h2 id="footer-partners-title" class="sr-only">
            {{ $texts('partners.title', 'Partners') }}
          </h2>
          <div
            v-for="group in partnerGroups"
            :key="group.key"
            class="flex w-full flex-col gap-3 sm:w-auto"
          >
            <h3 class="text-lg">{{ group.label }}</h3>
            <ul class="partner-row">
              <li v-for="sponsor in group.sponsors" :key="sponsor.uuid">
                <SponsorTile
                  :sponsor
                  :box="LOGO_BOXES.footerPartner"
                  :described-by="newTabHintId"
                />
              </li>
            </ul>
          </div>
        </section>
      </Container>
    </div>
    <div class="on-dark bg-primary-500 text-white">
      <Container class="!my-0 flex flex-col gap-4 py-9">
        <nav
          v-if="footerLinks.length"
          :aria-label="$texts('footer.navigation', 'Footer')"
        >
          <ul class="flex flex-wrap gap-x-6 gap-y-1">
            <li v-for="(link, i) in footerLinks" :key="`footer_${i}`">
              <VuepalLink
                :to="link.path"
                :target="link.target"
                class="inline-flex min-h-11 min-w-11 items-center underline underline-offset-4 hover:decoration-[3px]"
              >
                {{ link.label }}
                <span v-if="opensNewTab(link.target)" class="sr-only">
                  ({{ $texts('newTabHint', 'opens in a new tab') }})
                </span>
              </VuepalLink>
            </li>
          </ul>
        </nav>
        <p>{{ copyright }}</p>
      </Container>
    </div>
    <span :id="newTabHintId" hidden>
      {{ $texts('newTabHint', 'opens in a new tab') }}
    </span>
  </footer>
</template>

<script lang="ts" setup>
import type { NodeSponsorFragment } from '#graphql-operations'
import { defaultLinkTarget, opensNewTab } from '~/helpers/navigation'
import {
  LOGO_BOXES,
  SPONSORSHIP_PATH,
  SPONSOR_YEAR,
  tilesPerRow,
} from '~/helpers/sponsors'

const { $texts } = useEasyTexts()
const data = await useInitData()
const footerLinks = data.value.footerMenuLinks.map(({ link }) => {
  const path = link.url?.path ?? ''
  return { path, label: link.label, target: defaultLinkTarget(path) }
})
const newTabHintId = useId()

// Fixed legal line. The Drupal-side easy_texts value still carries the Liip
// starter default ("@year Liip AG"), so don't source this from translations.
const copyright =
  '© Drupal Events Switzerland. Drupal is a registered trademark of Dries Buytaert.'

const sponsorsTitleId = useId()
const ctaTitleId = useId()
const { currentByTier } = await useCurrentSponsors()

// Every paid tier has its own centred rows, with smaller tiles from tier to tier.
const sponsorTiers = computed(() =>
  [
    {
      key: 'platinum',
      label: $texts('sponsors.platinum', 'Platinum'),
      box: LOGO_BOXES.footerPlatinum,
      range: { min: 2, max: 3 },
    },
    {
      key: 'gold',
      label: $texts('sponsors.gold', 'Gold'),
      box: LOGO_BOXES.footerGold,
      range: { min: 2, max: 3 },
    },
    {
      key: 'silver',
      label: $texts('sponsors.silver', 'Silver'),
      box: LOGO_BOXES.footerStandard,
      range: { min: 3, max: 5 },
    },
    {
      key: 'bronze',
      label: $texts('sponsors.bronze', 'Bronze'),
      box: LOGO_BOXES.footerStandard,
      range: { min: 4, max: 6 },
    },
  ]
    .map((tier) => {
      const sponsors = currentByTier.value[tier.key] ?? []
      return {
        ...tier,
        sponsors,
        perRow: tilesPerRow(sponsors.length, tier.range),
      }
    })
    .filter((tier) => tier.sponsors.length),
)

function bundledPartner(
  title: string,
  href: string,
  src: string,
  width: number,
  height: number,
): NodeSponsorFragment {
  return {
    uuid: href,
    title,
    tier: 'media',
    year: SPONSOR_YEAR,
    link: { uri: { path: href } },
    logo: {
      first: { entity: { image: { wide: { urlPath: src, width, height } } } },
    },
  }
}

// Image uploads to Rokka currently fail, so media partners use bundled logos
// unless Media partner Sponsor entries exist.
const BUNDLED_MEDIA_PARTNERS = [
  bundledPartner(
    'The DropTimes',
    'https://www.thedroptimes.com/',
    '/images/logos/droptimes-logo.png',
    400,
    173,
  ),
  bundledPartner(
    'The Weekly Drop',
    'https://www.theweeklydrop.com/',
    '/images/logos/weeklydrop-logo-mini.png',
    594,
    73,
  ),
]

const partnerGroups = computed(() =>
  [
    {
      key: 'media',
      label: $texts('partners.media', 'Media partners'),
      sponsors: currentByTier.value.media ?? BUNDLED_MEDIA_PARTNERS,
    },
    {
      key: 'hosting',
      label: $texts('partners.hosting', 'Hosting powered by'),
      sponsors: currentByTier.value.hosting ?? [],
    },
  ].filter((group) => group.sponsors.length),
)
</script>
