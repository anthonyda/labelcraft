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
 * Traced from the Beiter Plunger drawing in the user's PDF (R32.AC2): side
 * view, pin to the left; the dimension bracket removed, the thread joined to
 * the nut.
 */
const PLUNGER =
  'M563 0L632 0L640 9L640 54L644 60L652 60L656 54L660 60L668 60L670 49L676 60L686 59L686 49L693 60L702 59L702 49L709 60L717 60L721 54L725 60L733 60L734 49L741 60L749 60L755 51L756 58L764 58L765 53L798 24L927 24L937 18L1045 18L1054 24L1198 24L1215 41L1215 96L1247 102L1247 174L1215 180L1215 235L1198 252L1054 252L1045 258L936 258L927 252L801 252L765 222L761 222L757 216L749 216L745 222L741 216L733 216L729 222L725 216L717 216L715 226L709 216L701 216L697 222L693 216L685 216L679 225L676 216L668 216L665 222L660 216L652 216L649 222L640 223L640 267L631 276L564 276L556 268L555 244L551 243L551 238L555 237L554 196L529 196L527 213L523 213L522 206L514 206L512 209L511 204L480 204L479 210L475 210L474 205L465 206L463 203L455 203L453 206L451 203L443 203L441 206L439 203L431 203L427 209L426 205L418 205L415 209L414 205L406 205L403 209L402 204L394 204L391 209L390 205L382 205L379 210L378 204L370 204L367 210L359 211L356 206L348 206L347 211L344 206L336 206L335 211L332 206L324 206L323 211L320 206L312 206L311 211L308 206L300 206L299 211L296 207L288 207L287 211L283 205L275 205L274 210L271 205L263 205L262 210L259 205L251 205L250 210L247 205L239 205L238 210L235 205L227 205L226 210L223 205L215 205L214 211L211 206L203 206L202 211L199 206L191 206L190 211L187 206L179 206L178 211L175 206L167 206L166 211L163 206L155 206L154 211L149 209L147 199L139 199L127 188L66 188L61 176L50 176L49 173L6 173L0 165L0 110L6 103L49 103L50 100L61 100L66 88L127 88L142 76L143 66L147 73L155 73L157 70L159 73L167 73L171 67L172 72L192 72L195 67L196 72L216 72L219 67L220 72L230 70L232 73L240 73L243 68L245 71L264 73L268 67L269 71L288 73L292 67L293 72L313 72L316 67L317 72L337 72L340 67L341 72L349 72L352 67L353 72L361 72L364 67L365 71L373 71L376 67L377 72L385 72L388 67L390 71L398 71L401 67L402 71L410 71L413 67L414 71L422 71L425 67L433 66L437 73L445 73L447 70L456 71L457 65L461 72L470 72L473 67L492 71L493 65L497 72L506 72L509 67L527 64L528 82L554 82L555 39L551 38L551 33L555 32L555 10Z'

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
        1247,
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
