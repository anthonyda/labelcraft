import { describe, expect, it } from 'vitest'
import { newDoc } from '../model/factory'
import { renderLabel } from '../render/renderLabel'
import { STICKER_CATEGORIES, stickerObject } from './stickers'

const archery = STICKER_CATEGORIES[0]

// R32.AC1–AC4
describe('stickers', () => {
  it('archery has Target, Vane and Nock', () => {
    expect(archery.name).toBe('Archery')
    expect(archery.stickers.map((s) => s.name)).toEqual([
      'Target',
      'Vane',
      'Nock',
      'Plunger',
      'Clicker',
      'Point',
    ])
  })

  for (const s of archery.stickers) {
    for (const style of ['outline', 'solid'] as const) {
      it(`${s.name} (${style}) fits the label, keeps proportions and prints ink`, async () => {
        const doc = newDoc({ widthMm: 40, heightMm: 12 })
        const o = stickerObject(s, style, doc.label)
        expect(o.name).toBe(`${s.name} (${style})`)
        expect(o.src.startsWith('data:image/svg+xml')).toBe(true)
        expect(o.width / o.height).toBeCloseTo(s.width / s.height, 5)
        expect(o.x).toBeGreaterThanOrEqual(0)
        expect(o.y).toBeGreaterThanOrEqual(0)
        expect(o.x + o.width).toBeLessThanOrEqual(40 + 1e-9)
        expect(o.y + o.height).toBeLessThanOrEqual(12 + 1e-9)
        const { canvas, outside } = await renderLabel({ ...doc, objects: [o] })
        expect(outside).toEqual([])
        const d = canvas
          .getContext('2d')!
          .getImageData(0, 0, canvas.width, canvas.height).data
        let ink = 0
        for (let i = 0; i < d.length; i += 4) if (d[i] === 0) ink++
        expect(ink).toBeGreaterThan(20)
      })
    }
  }

  it('solid has more ink than outline', async () => {
    const doc = newDoc({ widthMm: 40, heightMm: 12 })
    const ink = async (style: 'outline' | 'solid') => {
      const o = stickerObject(archery.stickers[2], style, doc.label)
      const { canvas } = await renderLabel({ ...doc, objects: [o] })
      const d = canvas
        .getContext('2d')!
        .getImageData(0, 0, canvas.width, canvas.height).data
      let n = 0
      for (let i = 0; i < d.length; i += 4) if (d[i] === 0) n++
      return n
    }
    expect(await ink('solid')).toBeGreaterThan((await ink('outline')) * 1.5)
  })
})
