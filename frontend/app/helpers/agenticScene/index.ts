/** A peak as SVG point lists. */
type Peak = {
  /** Peaks in the back are darker. */
  isFar: boolean
  light: string
  shade: string
  snow: string
  snowShade: string
  outline: string
}

type Figure = {
  /** File name in public/images/home, without its extension. */
  image: string
  x: number
  y: number
  width: number
  height: number
  shadow: { cx: number; cy: number; rx: number; ry: number }
}

export type Scene = {
  key: 'wide' | 'narrow'
  viewBox: string
  outlineWidth: number
  peaks: Peak[]
  ground: string
  figures: Figure[]
}

export const SCENE_COLOURS = {
  light: '#0074B6',
  shade: '#00588F',
  farLight: '#0F4A82',
  farShade: '#0C3C70',
  snow: '#F0F8FF',
  snowShade: '#B4DEF1',
  outline: '#12285F',
  ground: '#FFFFFF',
} as const

/** The same drawing for wide screens and, closer up, for phones. */
export const SCENES: Scene[] = [
  {
    key: 'wide',
    viewBox: '0 0 1440 430',
    outlineWidth: 6,
    peaks: [
      {
        isFar: true,
        light: '790,258 610,370 804,370 795,282',
        shade: '790,258 980,370 804,370 795,282',
        snow: '790,258 741,288 760,281 777,292 795,282',
        snowShade: '790,258 795,282 816,292 828,282 841,288',
        outline: '610,370 790,258 980,370',
      },
      {
        isFar: false,
        light: '580,212 310,370 600,370 587,245',
        shade: '580,212 840,370 600,370 587,245',
        snow: '580,212 507,255 535,244 560,260 587,245',
        snowShade: '580,212 587,245 615,260 632,245 650,255',
        outline: '310,370 580,212 840,370',
      },
      {
        isFar: false,
        light: '1190,50 860,370 1230,370 1204,117',
        shade: '1190,50 1560,370 1230,370 1204,117',
        snow: '1190,50 1101,136 1135,116 1166,147 1204,117',
        snowShade: '1190,50 1204,117 1240,147 1264,117 1290,136',
        outline: '860,370 1190,50 1560,370',
      },
    ],
    ground: '0,330 240,312 520,330 800,318 1080,338 1440,316 1440,432 0,432',
    figures: [
      {
        image: 'person-laptop',
        x: 752.8,
        y: 228.0,
        width: 74.4,
        height: 176.0,
        shadow: { cx: 790.0, cy: 402.0, rx: 29.7, ry: 4.0 },
      },
      {
        image: 'agent-flag',
        x: 836.5,
        y: 314.2,
        width: 90.0,
        height: 93.3,
        shadow: { cx: 881.5, cy: 405.5, rx: 36.0, ry: 4.5 },
      },
      {
        image: 'person-laptop-left',
        x: 935.9,
        y: 228.0,
        width: 74.4,
        height: 176.0,
        shadow: { cx: 973.0, cy: 402.0, rx: 29.7, ry: 4.0 },
      },
    ],
  },
  {
    key: 'narrow',
    viewBox: '0 0 390 270',
    outlineWidth: 4,
    peaks: [
      {
        isFar: true,
        light: '80,118 -50,230 94,230 85,142',
        shade: '80,118 210,230 94,230 85,142',
        snow: '80,118 45,148 58,141 71,152 85,142',
        snowShade: '80,118 85,142 98,152 106,142 115,148',
        outline: '-50,230 80,118 210,230',
      },
      {
        isFar: false,
        light: '272,34 72,230 296,230 281,75',
        shade: '272,34 502,230 296,230 281,75',
        snow: '272,34 218,87 239,74 257,93 281,75',
        snowShade: '272,34 281,75 303,93 318,75 334,87',
        outline: '72,230 272,34 502,230',
      },
    ],
    ground: '0,210 90,198 220,210 390,196 390,272 0,272',
    figures: [
      {
        image: 'person-laptop',
        x: 70.6,
        y: 134.0,
        width: 50.7,
        height: 120.0,
        shadow: { cx: 96.0, cy: 252.0, rx: 20.3, ry: 4.0 },
      },
      {
        image: 'agent-flag',
        x: 127.7,
        y: 192.8,
        width: 61.4,
        height: 63.6,
        shadow: { cx: 158.4, cy: 254.4, rx: 24.6, ry: 4.0 },
      },
      {
        image: 'person-laptop-left',
        x: 195.4,
        y: 134.0,
        width: 50.7,
        height: 120.0,
        shadow: { cx: 220.8, cy: 252.0, rx: 20.3, ry: 4.0 },
      },
    ],
  },
]
