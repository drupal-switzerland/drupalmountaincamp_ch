import { TICKET_SHOP_URL } from '~/helpers/navigation'

/** Folder under public/ that holds every file the media kit offers. */
export const MEDIA_KIT_FILES_PATH = '/images/media-kit'
export const MEDIA_KIT_PATH = '/media-kit'
export const MEDIA_KIT_TITLE = 'Media kit'
export const MEDIA_KIT_DESCRIPTION =
  'Logos, pictures, colours, fonts, facts and texts for writing and posting about Mountain Camp 2027 in Davos.'

export const CONTACT_EMAIL = 'info@drupalmountaincamp.ch'
export const LINKEDIN_URL =
  'https://www.linkedin.com/company/drupal-mountain-camp/'
export const AGENTIC_URL = 'https://agenticmountaincamp.ch/'
export const AGENTIC_MEDIA_KIT_URL = 'https://agenticmountaincamp.ch/media/'

export type KitFile = {
  /** File name inside MEDIA_KIT_FILES_PATH. */
  file: string
  /** What the download link shows, for example "PNG, 844 x 281". */
  label: string
}

export type KitPreview = 'navy' | 'light' | 'flush'

export type KitItem = {
  title: string
  text: string
  /** File shown as the preview picture. */
  preview: string
  alt: string
  width: number
  height: number
  background: KitPreview
  /** Spans the whole row: wide covers. */
  wide?: boolean
  /** Small square preview: icons and QR codes. */
  square?: boolean
  files: KitFile[]
}

export const LOGOS: KitItem[] = [
  {
    title: 'Logo for dark backgrounds',
    text: 'White letters. Use it on navy, on blue or on a dark, calm photo.',
    preview: 'previews/mountain-camp-logo-white.webp',
    alt: 'Mountain Camp logo in white, with the note 10 year edition',
    width: 844,
    height: 281,
    background: 'navy',
    files: [
      { file: 'mountain-camp-logo-white.svg', label: 'SVG' },
      { file: 'mountain-camp-logo-white.png', label: 'PNG, 844 x 281' },
    ],
  },
  {
    title: 'Logo for light backgrounds',
    text: 'Navy letters. Use it on white or on a light, calm background.',
    preview: 'previews/mountain-camp-logo-navy.webp',
    alt: 'Mountain Camp logo in navy, with the note 10 year edition',
    width: 844,
    height: 281,
    background: 'light',
    files: [
      { file: 'mountain-camp-logo-navy.svg', label: 'SVG' },
      { file: 'mountain-camp-logo-navy.png', label: 'PNG, 844 x 281' },
    ],
  },
  {
    title: 'Mountain mark',
    text: 'The mountain alone, for small sizes where the name cannot be read.',
    preview: 'previews/mountain-camp-mark-navy.webp',
    alt: 'Navy mountain with a white Swiss cross',
    width: 1587,
    height: 1019,
    background: 'light',
    files: [
      { file: 'mountain-camp-mark-navy.svg', label: 'SVG' },
      { file: 'mountain-camp-mark-navy.png', label: 'PNG, 1587 x 1019' },
    ],
  },
]

export const PICTURES: KitItem[] = [
  {
    title: 'Header for X, Bluesky and Mastodon',
    text: 'For the top of a profile. The words stay clear of the profile picture and of the edges that the networks cut.',
    preview: 'previews/mountain-camp-social-header.webp',
    alt: 'Open Source on top of the world. March 2-4, 2027, Davos. A pale blue mountain ridge with white snow caps under a navy sky.',
    width: 1500,
    height: 500,
    background: 'flush',
    wide: true,
    files: [
      {
        file: 'mountain-camp-social-header.png',
        label: 'PNG, 1500 x 500',
      },
    ],
  },
  {
    title: 'Page cover',
    text: 'For the top of a LinkedIn page. The text sits right of the middle, clear of the page logo on wide screens and on phones.',
    preview: 'previews/mountain-camp-linkedin-page-cover.webp',
    alt: 'Open Source on top of the world. Mountain Camp, March 2-4, 2027, Davos. A white mountain ridge under a blue sky.',
    width: 2256,
    height: 382,
    background: 'flush',
    wide: true,
    files: [
      {
        file: 'mountain-camp-linkedin-page-cover.png',
        label: 'PNG, 2256 x 382',
      },
    ],
  },
  {
    title: 'Profile picture',
    text: 'Square, for every network. X, Bluesky, Mastodon and Instagram show it in a circle.',
    preview: 'previews/mountain-camp-profile-picture.webp',
    alt: 'Mountain Camp logo with the note 10 year edition, on a blue sky',
    width: 800,
    height: 800,
    background: 'light',
    square: true,
    files: [
      { file: 'mountain-camp-profile-picture.png', label: 'PNG, 800 x 800' },
    ],
  },
  {
    title: 'Event cover',
    text: 'For a LinkedIn event, in the 16:9 shape LinkedIn asks for.',
    preview: 'previews/mountain-camp-linkedin-event-cover-2560x1440.webp',
    alt: 'Open Source on top of the world. March 2-4, 2027, Davos. A pale blue mountain ridge with white snow caps under a navy sky.',
    width: 2560,
    height: 1440,
    background: 'flush',
    files: [
      {
        file: 'mountain-camp-linkedin-event-cover-2560x1440.png',
        label: 'PNG, 2560 x 1440',
      },
    ],
  },
  {
    title: 'Background',
    text: 'The blue sky with the white ridge, for slides and for your own pictures.',
    preview: 'previews/mountain-camp-background-1920x1080.webp',
    alt: 'Blue sky above a white mountain ridge, with five small Swiss crosses over one peak',
    width: 1920,
    height: 1080,
    background: 'flush',
    files: [
      {
        file: 'mountain-camp-background-1920x1080.png',
        label: 'PNG, 1920 x 1080',
      },
    ],
  },
]

export const QR_CODES: KitItem[] = [
  {
    title: 'Website',
    text: 'Opens drupalmountaincamp.ch.',
    preview: 'qr-website.svg',
    alt: 'QR code for drupalmountaincamp.ch',
    width: 410,
    height: 410,
    background: 'light',
    square: true,
    files: [
      { file: 'qr-website.svg', label: 'SVG' },
      { file: 'qr-website.png', label: 'PNG, 820 x 820' },
    ],
  },
  {
    title: 'Tickets',
    text: 'Opens the ticket shop for Mountain Camp 2027.',
    preview: 'qr-tickets.svg',
    alt: 'QR code for the Mountain Camp 2027 ticket shop',
    width: 450,
    height: 450,
    background: 'light',
    square: true,
    files: [
      { file: 'qr-tickets.svg', label: 'SVG' },
      { file: 'qr-tickets.png', label: 'PNG, 900 x 900' },
    ],
  },
]

const DCH_PNG_WIDTH = 2000

const dchLogo = (
  name: string,
  title: string,
  text: string,
  alt: string,
  height: number,
  background: KitPreview,
  wide = false,
): KitItem => ({
  title,
  text,
  preview: `previews/drupal-switzerland-${name}.webp`,
  alt,
  width: DCH_PNG_WIDTH,
  height,
  background,
  wide,
  files: [
    { file: `drupal-switzerland-${name}.svg`, label: 'SVG' },
    {
      file: `drupal-switzerland-${name}.png`,
      label: `PNG, ${DCH_PNG_WIDTH} x ${height}`,
    },
  ],
})

const DCH_LOGO_ALT = 'Drupal Switzerland logo: a mountain with a Swiss cross'

export const DRUPAL_SWITZERLAND_LOGOS: KitItem[] = [
  dchLogo(
    'logo-navy',
    'Drupal Switzerland, light backgrounds',
    'Navy, with the name beside the mountain.',
    `${DCH_LOGO_ALT}, the name beside it, in navy`,
    873,
    'light',
  ),
  dchLogo(
    'logo-white',
    'Drupal Switzerland, dark backgrounds',
    'White, with the name beside the mountain.',
    `${DCH_LOGO_ALT}, the name beside it, in white`,
    873,
    'navy',
  ),
  dchLogo(
    'logo-stacked-navy',
    'Drupal Switzerland stacked, light backgrounds',
    'Navy, with the name under the mountain.',
    `${DCH_LOGO_ALT}, the name under it, in navy`,
    1560,
    'light',
  ),
  dchLogo(
    'logo-stacked-white',
    'Drupal Switzerland stacked, dark backgrounds',
    'White, with the name under the mountain.',
    `${DCH_LOGO_ALT}, the name under it, in white`,
    1560,
    'navy',
  ),
  dchLogo(
    'mark-navy',
    'Drupal Switzerland mountain, light backgrounds',
    'The mountain alone, in navy, for small sizes.',
    'Navy mountain with a white Swiss cross',
    1284,
    'light',
  ),
  dchLogo(
    'mark-white',
    'Drupal Switzerland mountain, dark backgrounds',
    'The mountain alone, in white, for small sizes.',
    'White mountain with a navy Swiss cross',
    1283,
    'navy',
  ),
  dchLogo(
    'logo-wide-white',
    'Drupal Switzerland wide, dark backgrounds',
    'White, small mountain and the name on one line, for headers and footers.',
    `${DCH_LOGO_ALT}, the name on one line beside it, in white`,
    254,
    'navy',
    true,
  ),
]

const POST_SIZE = 2400
const POST_LABEL = `PNG, ${POST_SIZE} x ${POST_SIZE}`

const post = (
  name: string,
  title: string,
  text: string,
  alt: string,
): KitItem => ({
  title,
  text,
  preview: `previews/${name}.webp`,
  alt,
  width: POST_SIZE,
  height: POST_SIZE,
  background: 'flush',
  files: [{ file: `${name}.png`, label: POST_LABEL }],
})

export const SPEAKERS: KitItem[] = [
  post(
    'speaker-dries-buytaert',
    'Dries Buytaert, fireside chat',
    'Founder and project lead of Drupal',
    "Dries Buytaert in glasses and a checked shirt, smiling over his shoulder from an armchair, on a navy background. Text reads: Guess Who's Coming to Mountain Camp? Dries Is. Founder of Drupal, Fireside Chat. 2 - 4 March 2027, Davos. Mountain Camp 10 years logo.",
  ),
  post(
    'speaker-lena-fuhrimann',
    'Lena Fuhrimann, keynote',
    'A Practical Guide to Fast and Private LLMs',
    'Lena Fuhrimann smiling against a blue sky above a white mountain ridge. Text reads: Keynote speaker. Lena Fuhrimann. A Practical Guide to Fast and Private LLMs. 2 to 4 March 2027, Davos. Mountain Camp 10 years logo.',
  ),
  post(
    'speaker-alexander-varwijk',
    'Alexander Varwijk',
    'Mind the gap: done isn’t delivered',
    'Alexander Varwijk in a grey sweater, smiling against a blue sky above a white mountain ridge. Text reads: Featured speaker. Alexander Varwijk. Mind the gap: done isn’t delivered. 2 to 4 March 2027, Davos. Mountain Camp 10 years logo.',
  ),
  post(
    'speaker-pierre-dureau',
    'Pierre Dureau',
    'Design tokens, the new frontier of Drupal theming',
    'Pierre Dureau in a cap and glasses, smiling against a blue sky above a white mountain ridge. Text reads: Featured speaker. Pierre Dureau. Design tokens, the new frontier of Drupal theming. 2 to 4 March 2027, Davos. Mountain Camp 10 years logo.',
  ),
  post(
    'speaker-sascha-grossenbacher',
    'Sascha Grossenbacher',
    'In-depth observability of your Drupal websites using the Monitoring project, OpenTelemetry and more',
    'Sascha Grossenbacher in a striped short-sleeved shirt, smiling against a blue sky above a white mountain ridge. Text reads: Featured speaker. Sascha Grossenbacher. In-depth observability of your Drupal websites using the Monitoring project, OpenTelemetry and more. 2 to 4 March 2027, Davos. Mountain Camp 10 years logo.',
  ),
  post(
    'speaker-ulla-koho',
    'Ulla Koho',
    'AI Needed to Happen to Make Me Fall in Love with Drupal',
    'Ulla Koho in a white striped sweater, glasses pushed up on her head, smiling against a blue sky above a white mountain ridge. Text reads: Featured speaker. Ulla Koho. AI Needed to Happen to Make Me Fall in Love with Drupal. 2 to 4 March 2027, Davos. Mountain Camp 10 years logo.',
  ),
]

export const SPONSORS: KitItem[] = [
  post(
    'sponsor-soul-media',
    'soul.media, silver sponsor',
    'An agency for digital visions, from start-ups to established market leaders.',
    'Mountain Camp graphic announcing soul.media as a silver sponsor of Mountain Camp 2027. Thank you, soul.media.',
  ),
]

const BACKGROUNDS_SVG_LABEL = 'SVG'

const emptyBackground = (
  name: string,
  title: string,
  text: string,
  alt: string,
): KitItem => ({
  title,
  text,
  preview: `previews/background-${name}.webp`,
  alt,
  width: POST_SIZE,
  height: POST_SIZE,
  background: 'flush',
  files: [
    { file: `background-${name}.svg`, label: BACKGROUNDS_SVG_LABEL },
    { file: `background-${name}.png`, label: POST_LABEL },
  ],
})

export const EMPTY_BACKGROUNDS: KitItem[] = [
  emptyBackground(
    'speaker',
    'Speaker',
    'The look of the speaker posts.',
    'Blue sky above a white mountain ridge with a light blue edge, Mountain Camp logo at the bottom right',
  ),
  emptyBackground(
    'sponsor-dark',
    'Sponsor, dark',
    'The look of the silver sponsor post.',
    'Navy sky with five white crosses above a white mountain ridge, white Mountain Camp logo at the top',
  ),
  emptyBackground(
    'sponsor-light',
    'Sponsor, light',
    'The look of the bronze sponsor post.',
    'White sky with five navy crosses above a navy mountain ridge, navy Mountain Camp logo at the top',
  ),
  emptyBackground(
    'call-ice',
    'Call, ice blue',
    'The look of the call for proposals posts.',
    'Ice blue sky with five white crosses above a navy mountain ridge, navy Mountain Camp logo at the top right',
  ),
  emptyBackground(
    'call-lilac',
    'Call, lilac',
    'The look of the deadline posts.',
    'Pale lilac sky with five lilac crosses above a navy mountain ridge, navy Mountain Camp logo at the top right',
  ),
  emptyBackground(
    'track-dark',
    'Track, dark',
    'The look of the dark track posts.',
    'Navy background with a faint mountain ridge, white Mountain Camp logo at the top right',
  ),
  emptyBackground(
    'track-light',
    'Track, light',
    'The look of the light track posts.',
    'Blue sky above a white mountain ridge, white Mountain Camp logo at the top right',
  ),
  emptyBackground(
    'announcement',
    'Announcement',
    'The look of the get involved and travel posts.',
    'Navy and blue sky above a low white mountain ridge, white Mountain Camp logo at the top',
  ),
]

export type KitColour = {
  name: string
  hex: string
  use: string
  /** Tailwind classes of the swatch and the text on it. */
  swatch: string
}

export const COLOURS: KitColour[] = [
  {
    name: 'Navy',
    hex: '#12285F',
    use: 'Text, and dark backgrounds.',
    swatch: 'bg-brand-navy text-white',
  },
  {
    name: 'Blue',
    hex: '#006AA9',
    use: 'Links and small accents on white.',
    swatch: 'bg-brand-blue text-white',
  },
  {
    name: 'Sky',
    hex: '#009CDE',
    use: 'Text on navy, large headings on white.',
    swatch: 'bg-brand-sky text-brand-navy',
  },
  {
    name: 'Ice',
    hex: '#CCEDF9',
    use: 'Background with navy text.',
    swatch: 'bg-brand-ice text-brand-navy',
  },
  {
    name: 'Lilac',
    hex: '#CCBAF4',
    use: 'Background with navy text.',
    swatch: 'bg-brand-lilac text-brand-navy',
  },
  {
    name: 'Tint',
    hex: '#F0F8FF',
    use: 'Page background with navy text.',
    swatch: 'bg-brand-tint text-brand-navy',
  },
]

export const TAGLINES = [
  'Open Source on top of the world',
  'Make friends the Swiss way',
  'Let’s reach higher together',
  'Come for the Software, Stay for the Community',
]

export type KitLink = { text: string; href: string }
export type KitFact = { term: string; text: string; link?: KitLink }

export const FACTS: KitFact[] = [
  { term: 'Name', text: 'Mountain Camp 2027, also Drupal Mountain Camp 2027' },
  { term: 'Dates', text: 'March 2-4, 2027' },
  { term: 'Pre-conference', text: 'February 27 to March 1, 2027' },
  {
    term: 'Place',
    text: 'Davos Congress Centre, Talstrasse 49A, 7270 Davos, Switzerland',
  },
  { term: 'Theme 2027', text: 'Humans with AI in the Loop' },
  {
    term: 'Edition',
    text: 'The sixth camp, ten years after the first gathering in 2017',
  },
  {
    term: 'Organiser',
    text: 'Drupal Events Switzerland, with a team of volunteers from the community',
  },
  {
    term: 'Tickets',
    text: '',
    link: { text: 'Ticket shop on pretix', href: TICKET_SHOP_URL },
  },
  {
    term: 'LinkedIn',
    text: '',
    link: { text: 'Mountain Camp on LinkedIn', href: LINKEDIN_URL },
  },
]

export type KitDay = { day: string; items: string[] }

export const PROGRAMME: KitDay[] = [
  {
    day: 'Saturday, February 27 to Monday, March 1',
    items: [
      'Pre-conference: co-working, contribution sprints, skiing and snowboarding',
    ],
  },
  {
    day: 'Tuesday, March 2',
    items: [
      'Registration opens at 12:00',
      'AI hackathon and workshops',
      'Welcome apero',
    ],
  },
  {
    day: 'Wednesday, March 3',
    items: [
      'Opening ceremony and fireside chat with Dries Buytaert',
      'Two parallel session tracks',
      'Fondue Night with sledding or a torch walk',
    ],
  },
  {
    day: 'Thursday, March 4',
    items: ['Two parallel session tracks', 'Closing ceremony', 'Social event'],
  },
]

export const TEXT_ONE_LINE =
  'Mountain Camp 2027: three days of open source sessions, workshops and sprints in Davos, March 2-4, 2027.'

export const TEXT_SHORT =
  'Mountain Camp 2027 takes place on March 2-4, 2027 at the Davos Congress Centre. The open source community from Switzerland and around the world gathers for three days of sessions, workshops, sprints and co-working, with the Swiss Alps right outside the door. The theme of 2027 is "Humans with AI in the Loop".'

export const TEXT_LONG = [
  'Mountain Camp brings the open source community to the mountains. The sixth camp takes place on March 2-4, 2027 at the Davos Congress Centre, ten years after the first gathering in 2017. The theme of 2027 is "Humans with AI in the Loop".',
  'The camp starts on Tuesday with an AI hackathon and workshops. Wednesday and Thursday have two parallel session tracks with keynotes, talks, workshops and lightning talks, and rooms for contribution. The weekend before is for co-working, sprints and skiing.',
  'Evenings belong to the community: a welcome apero, the Fondue Night with sledding, and a social event after the closing ceremony. Volunteers organise the camp, and sponsors keep it independent and affordable.',
]

export const PAGE_LINKS: KitLink[] = [
  { text: 'Program', href: '/program' },
  { text: 'Speakers', href: '/speakers' },
  { text: 'Sponsors', href: '/sponsors' },
  { text: 'Team', href: '/team' },
  { text: 'Davos and travel', href: '/davos' },
  { text: 'News', href: '/news' },
  { text: 'Code of Conduct', href: '/code-conduct' },
]

type KitSection = { id: string; title: string }

export const SECTION_GROUPS: {
  id: string
  title: string
  sections: KitSection[]
}[] = [
  {
    id: 'identity',
    title: 'Identity',
    sections: [
      { id: 'logos', title: 'Logo' },
      { id: 'colours', title: 'Colours' },
      { id: 'fonts', title: 'Fonts' },
    ],
  },
  {
    id: 'words',
    title: 'Words',
    sections: [
      { id: 'taglines', title: 'Taglines' },
      { id: 'texts', title: 'Texts' },
      { id: 'facts', title: 'Facts' },
    ],
  },
  {
    id: 'downloads',
    title: 'Downloads',
    sections: [
      { id: 'pictures', title: 'Pictures' },
      { id: 'speakers', title: 'Speakers and sponsors' },
      { id: 'backgrounds', title: 'Empty post backgrounds' },
      { id: 'qr-codes', title: 'QR codes' },
    ],
  },
  {
    id: 'more',
    title: 'More',
    sections: [{ id: 'contact', title: 'Contact' }],
  },
  {
    id: 'drupal-switzerland',
    title: 'Drupal Switzerland',
    sections: [{ id: 'drupal-switzerland-logos', title: 'Logos' }],
  },
]

export const SECTIONS = SECTION_GROUPS.flatMap((group) => group.sections)

export const kitFileUrl = (file: string) => `${MEDIA_KIT_FILES_PATH}/${file}`
