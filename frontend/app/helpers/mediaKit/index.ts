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
    preview: 'mountain-camp-logo-white.png',
    alt: 'Mountain Camp logo in white, with the note 10 year edition',
    width: 844,
    height: 281,
    background: 'navy',
    files: [{ file: 'mountain-camp-logo-white.png', label: 'PNG, 844 x 281' }],
  },
  {
    title: 'Logo for light backgrounds',
    text: 'Navy letters. Use it on white or on a light, calm background.',
    preview: 'mountain-camp-logo-navy.png',
    alt: 'Mountain Camp logo in navy, with the note 10 year edition',
    width: 844,
    height: 281,
    background: 'light',
    files: [{ file: 'mountain-camp-logo-navy.png', label: 'PNG, 844 x 281' }],
  },
  {
    title: 'Mountain mark',
    text: 'The mountain alone, for small sizes where the name cannot be read.',
    preview: 'mountain-camp-mark-navy.png',
    alt: 'Navy mountain with a white Swiss cross',
    width: 1587,
    height: 1019,
    background: 'light',
    files: [{ file: 'mountain-camp-mark-navy.png', label: 'PNG, 1587 x 1019' }],
  },
]

export const PICTURES: KitItem[] = [
  {
    title: 'Page cover',
    text: 'For the top of a LinkedIn page. The text sits right of the middle, clear of the page logo on wide screens and on phones.',
    preview: 'mountain-camp-linkedin-page-cover.png',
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
    title: 'Event cover',
    text: 'For a LinkedIn event.',
    preview: 'mountain-camp-linkedin-event-cover.png',
    alt: 'Mountain Camp logo. Open Source on top of the world. March 2-4, 2027, Davos. A white mountain ridge under a blue sky.',
    width: 3552,
    height: 888,
    background: 'flush',
    wide: true,
    files: [
      {
        file: 'mountain-camp-linkedin-event-cover.png',
        label: 'PNG, 3552 x 888',
      },
    ],
  },
  {
    title: 'Profile logo',
    text: 'Square, for a page or group picture.',
    preview: 'mountain-camp-linkedin-logo.png',
    alt: 'Mountain Camp logo on a blue sky above a white mountain ridge',
    width: 800,
    height: 800,
    background: 'light',
    square: true,
    files: [
      { file: 'mountain-camp-linkedin-logo.png', label: 'PNG, 800 x 800' },
    ],
  },
  {
    title: 'Background',
    text: 'The blue sky with the white ridge, for slides and for your own pictures.',
    preview: 'mountain-camp-background-1920x1080.png',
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

export type KitColour = {
  name: string
  hex: string
  use: string
  /** Tailwind class of the swatch. */
  swatch: string
}

export const COLOURS: KitColour[] = [
  {
    name: 'Navy',
    hex: '#12285F',
    use: 'Text, and dark backgrounds.',
    swatch: 'bg-brand-navy',
  },
  {
    name: 'Blue',
    hex: '#006AA9',
    use: 'Links and small accents on white.',
    swatch: 'bg-brand-blue',
  },
  {
    name: 'Sky',
    hex: '#009CDE',
    use: 'Text on navy, large headings on white.',
    swatch: 'bg-brand-sky',
  },
  {
    name: 'Ice',
    hex: '#CCEDF9',
    use: 'Background with navy text.',
    swatch: 'bg-brand-ice',
  },
  {
    name: 'Lilac',
    hex: '#CCBAF4',
    use: 'Background with navy text.',
    swatch: 'bg-brand-lilac',
  },
  {
    name: 'Tint',
    hex: '#F0F8FF',
    use: 'Page background with navy text.',
    swatch: 'bg-brand-tint',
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

export const SECTIONS = [
  { id: 'logos', title: 'Logos' },
  { id: 'pictures', title: 'Pictures' },
  { id: 'qr-codes', title: 'QR codes' },
  { id: 'colours', title: 'Colours' },
  { id: 'fonts', title: 'Fonts' },
  { id: 'facts', title: 'Facts' },
  { id: 'texts', title: 'Texts' },
  { id: 'contact', title: 'Contact' },
] as const

export const kitFileUrl = (file: string) => `${MEDIA_KIT_FILES_PATH}/${file}`
