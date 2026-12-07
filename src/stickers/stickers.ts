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

/**
 * Traced from the Beiter Plunger drawing in the user's PDF (R32.AC2): the
 * short model, side view, pin to the left; the dimension bracket removed, the thread joined to
 * the nut.
 */
const PLUNGER =
  'M402 0L471 1L479 9L479 57L482 60L491 59L491 49L498 60L522 60L528 51L530 60L538 60L539 49L546 60L556 58L555 49L562 60L570 60L572 50L578 60L586 60L588 50L594 60L602 60L604 50L610 60L618 60L624 51L625 57L633 57L668 24L797 24L807 18L914 18L924 24L1068 24L1085 42L1085 96L1117 102L1117 174L1085 180L1085 235L1068 252L924 252L915 258L806 258L797 252L669 252L630 222L627 216L618 216L615 222L610 216L602 216L598 222L594 216L586 216L585 227L578 216L569 217L569 227L562 216L554 216L549 225L546 216L538 216L534 222L530 216L522 216L516 225L514 216L506 216L500 225L498 216L490 216L484 225L479 226L479 267L470 276L403 276L394 267L393 181L367 181L366 199L301 199L298 203L227 202L226 210L222 204L199 206L197 203L189 203L187 206L175 206L173 203L165 203L163 206L155 206L154 211L149 209L148 202L142 202L127 188L66 188L61 176L52 176L49 173L11 173L10 176L0 166L0 110L10 100L11 103L48 103L49 100L61 100L66 88L126 88L142 76L143 66L147 67L148 71L156 71L159 67L160 72L169 70L171 73L179 73L181 70L204 72L214 70L215 66L218 71L226 71L227 65L231 72L242 70L245 74L263 74L266 70L269 74L299 74L302 70L304 73L312 73L314 67L328 72L347 71L348 65L351 71L359 71L362 62L366 62L367 82L393 82L394 9Z'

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
      make(
        'plunger',
        'Plunger',
        1117,
        276,
        8,
        outlined(PLUNGER, 14),
        filled(PLUNGER),
      ),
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
