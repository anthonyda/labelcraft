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

/** Traced from the user's line drawing (R32.AC2): front view, ears up. */
const NOCK =
  'M0 558L16 394L32 306L26 274L27 245L31 228L31 204L23 177L21 149L33 18L41 6L54 0L67 1L73 4L78 8L83 16L104 124L105 230L95 253L96 281L106 301L118 313L137 323L155 325L167 324L176 321L190 313L202 301L212 281L214 258L209 241L203 231L203 158L206 114L225 16L227 12L238 2L245 0L260 2L272 12L275 18L287 145L286 173L277 208L277 226L282 252L281 286L278 300L267 324L303 560L285 746L270 826L269 867L35 867L34 818L21 745Z'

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
      make('nock', 'Nock', 303, 867, 8, outlined(NOCK, 12), filled(NOCK)),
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
