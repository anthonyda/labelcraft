/** Add a sticker dialog (spec R32.AC1, AC3). */
import { useState } from 'react'
import { useEditorStore } from '../editor/useEditor'
import { Button } from '../ui/icons'
import { Modal } from '../ui/Modal'
import {
  STICKER_CATEGORIES,
  stickerDataUrl,
  stickerObject,
  type StickerStyle,
} from './stickers'

/** Outline or solid, remembered for the session (R32.AC1). */
let lastStyle: StickerStyle = 'outline'

export function StickerPicker({
  open,
  onClose,
  onAdded,
}: {
  open: boolean
  onClose: () => void
  onAdded?: () => void
}) {
  const store = useEditorStore()
  const [categoryId, setCategoryId] = useState(STICKER_CATEGORIES[0].id)
  const [style, setStyleState] = useState<StickerStyle>(lastStyle)
  const setStyle = (s: StickerStyle) => {
    lastStyle = s
    setStyleState(s)
  }
  const category =
    STICKER_CATEGORIES.find((c) => c.id === categoryId) ?? STICKER_CATEGORIES[0]

  return (
    <Modal
      open={open}
      title="Add a sticker"
      onClose={onClose}
      className="sticker-picker"
    >
      <div className="sticker-bar">
        <div className="chips" role="group" aria-label="Sticker categories">
          {STICKER_CATEGORIES.map((c) => (
            <Button
              key={c.id}
              icon="sticker"
              className="chip"
              aria-pressed={c.id === category.id}
              onClick={() => setCategoryId(c.id)}
            >
              {c.name}
            </Button>
          ))}
        </div>
        <div className="segmented" role="group" aria-label="Sticker style">
          {(['outline', 'solid'] as const).map((s) => (
            <Button
              key={s}
              icon={s === 'outline' ? 'styleOutline' : 'styleSolid'}
              aria-pressed={style === s}
              onClick={() => setStyle(s)}
            >
              {s === 'outline' ? 'Outline' : 'Solid'}
            </Button>
          ))}
        </div>
      </div>
      <div className="sticker-grid" role="group" aria-label="Stickers">
        {category.stickers.map((s) => (
          <button
            key={s.id}
            type="button"
            className="sticker"
            aria-label={s.name}
            title={s.name}
            onClick={() => {
              store.addObject(stickerObject(s, style, store.doc.label))
              onClose()
              onAdded?.()
            }}
          >
            <img src={stickerDataUrl(s, style)} alt="" />
            <span>{s.name}</span>
          </button>
        ))}
      </div>
      <div className="actions">
        <Button icon="close" onClick={onClose}>
          Close
        </Button>
      </div>
    </Modal>
  )
}
