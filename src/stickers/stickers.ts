/**
 * Stickers (spec R32): SVG drawings shipped with the app, each in an outline
 * and a solid version, added to the label as black-and-white images.
 */
import { createObject } from '../model/factory'
import type { ImageObject, LabelSetup } from '../model/types'
import { fitImageMm } from '../editor/images'

export type StickerStyle = 'outline' | 'solid'

export type Sticker = {
  id: string
  name: string
  /** Drawing box: width and height in its own units. */
  width: number
  height: number
  /** SVG markup inside the box, per style. */
  body: Record<StickerStyle, string>
}

export type StickerCategory = { id: string; name: string; stickers: Sticker[] }

const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`

const filled = (d: string, evenOdd = false) =>
  `<path fill="#000"${evenOdd ? ' fill-rule="evenodd"' : ''} d="${d}"/>`
const outlined = (d: string, w: number) =>
  `<path fill="none" stroke="#000" stroke-width="${w}" stroke-linejoin="round" d="${d}"/>`

/** Traced from the user's photo (R32.AC2): profile, tall end at the back. */
const VANE =
  'M0.0 96.8L1.1 92.9L1.8 83.0L3.9 74.6L13.8 63.2L23.7 47.3L28.6 35.7L32.1 23.0L34.6 16.6L39.2 9.9L44.9 5.0L47.7 3.2L57.9 0.0L67.1 0.4L153.6 19.8L197.4 27.2L219.3 30.0L222.9 31.1L229.2 31.4L232.4 32.5L254.3 36.0L273.4 40.6L273.7 41.3L287.5 46.3L291.7 49.1L295.9 50.9L332.0 76.0L338.7 79.9L341.2 80.2L341.5 80.9L345.4 82.7L349.0 85.9L355.3 93.3L356.0 97.9L353.5 98.6L290.0 99.3L276.9 100.0L234.5 100.0L22.6 98.2L3.5 97.9L0.4 97.2Z'

/** Traced from the user's photo (R32.AC2): front view with the throat. */
const NOCK =
  'M201 0L215 0L223 8L247 118L247 125L238 154L232 184L240 227L239 249L231 282L238 376L240 473L226 584L213 636L201 714L187 724L160 731L139 733L87 731L50 721L40 716L29 706L20 627L15 618L7 579L0 483L20 291L20 280L13 242L20 185L5 131L5 122L26 12L30 6L37 3L48 4L54 9L58 20L74 115L74 202L64 231L66 279L68 281L73 279L94 296L115 302L136 300L150 294L169 277L182 260L188 231L186 219L177 198L175 114L187 46L190 16L195 4Z'

/** A sticker with room around the drawing so outline strokes aren't cut. */
const make = (
  id: string,
  name: string,
  w: number,
  h: number,
  pad: number,
  outline: string,
  solid: string,
): Sticker => {
  const wrap = (body: string) =>
    `<g transform="translate(${pad} ${pad})">${body}</g>`
  return {
    id,
    name,
    width: w + 2 * pad,
    height: h + 2 * pad,
    body: { outline: wrap(outline), solid: wrap(solid) },
  }
}

export const STICKER_CATEGORIES: StickerCategory[] = [
  {
    id: 'archery',
    name: 'Archery',
    stickers: [
      make(
        'target',
        'Target',
        40,
        40,
        1.5,
        outlined(circle(20, 20, 19), 2.4) +
          outlined(circle(20, 20, 13), 2.4) +
          outlined(circle(20, 20, 7), 2.4) +
          filled(circle(20, 20, 3)),
        filled(
          circle(20, 20, 20) +
            circle(20, 20, 16) +
            circle(20, 20, 12) +
            circle(20, 20, 8) +
            circle(20, 20, 4),
          true,
        ),
      ),
      make('vane', 'Vane', 356, 100, 4, outlined(VANE, 6), filled(VANE)),
      make('nock', 'Nock', 248, 734, 9, outlined(NOCK, 14), filled(NOCK)),
    ],
  },
]

/** The sticker as a standalone SVG file. */
export const stickerSvg = (s: Sticker, style: StickerStyle): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${s.width}" height="${s.height}" viewBox="0 0 ${s.width} ${s.height}">${s.body[style]}</svg>`

export const stickerDataUrl = (s: Sticker, style: StickerStyle): string =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(stickerSvg(s, style))}`

/** R32.AC3: an image object, centred and sized to fit the label. */
export const stickerObject = (
  s: Sticker,
  style: StickerStyle,
  label: LabelSetup,
): ImageObject => {
  const { width, height } = fitImageMm(s.width, s.height, label)
  return {
    ...(createObject('image', label) as ImageObject),
    src: stickerDataUrl(s, style),
    name: `${s.name} (${style})`,
    width,
    height,
    x: (label.widthMm - width) / 2,
    y: (label.heightMm - height) / 2,
  }
}
