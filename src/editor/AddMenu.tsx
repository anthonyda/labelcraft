/** Add-object menu (T4.1) incl. image file picker (T4.3). */
import { useRef, useState } from 'react'
import type { ObjectType } from '../model/types'
import { Button, type IconName } from '../ui/icons'
import { IMAGE_ACCEPT, imageObjectFromFile } from './images'
import { useEditorStore } from './useEditor'
import { StickerPicker } from '../stickers/StickerPicker'

const ITEMS: [Exclude<ObjectType, 'image'>, string, IconName][] = [
  ['text', 'Text', 'text'],
  ['rect', 'Rectangle', 'rect'],
  ['ellipse', 'Ellipse', 'ellipse'],
  ['line', 'Line', 'line'],
  ['qr', 'QR code', 'qr'],
  ['barcode', 'Barcode', 'barcode'],
]

export function AddMenu({ onAdded }: { onAdded?: () => void } = {}) {
  const store = useEditorStore()
  const fileRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string>()
  const [stickers, setStickers] = useState(false)

  const addImage = async (file: File | undefined) => {
    if (!file) return
    setError(undefined)
    try {
      store.addObject(await imageObjectFromFile(file, store.doc.label))
      onAdded?.()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  return (
    <div className="group" role="group" aria-label="Add">
      <span className="row-label" aria-hidden="true">
        Add
      </span>
      {ITEMS.map(([type, name, icon]) => (
        <Button
          key={type}
          icon={icon}
          onClick={() => {
            store.addObject(type)
            onAdded?.()
          }}
        >
          {name}
        </Button>
      ))}
      <Button icon="image" onClick={() => fileRef.current?.click()}>
        Image
      </Button>
      {/* R32 */}
      <Button
        icon="sticker"
        aria-label="Stickers…"
        title="Add a sticker"
        onClick={() => setStickers(true)}
      >
        <span className="narrow-hide">Stickers…</span>
      </Button>
      <StickerPicker
        open={stickers}
        onClose={() => setStickers(false)}
        onAdded={onAdded}
      />
      <input
        ref={fileRef}
        type="file"
        accept={IMAGE_ACCEPT}
        hidden
        aria-label="Image file"
        data-testid="image-file"
        onChange={(e) => {
          void addImage(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
