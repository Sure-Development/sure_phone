import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog, Header, IconButton } from '../../../components/ui'
import { usePhoneStore } from '../../../store/phoneStore'
import type { Photo } from '../../../types/phone'

export function PhotosPage() {
  const { photos, deletePhoto } = usePhoneStore()
  const [pendingDelete, setPendingDelete] = useState<Photo | undefined>()

  return (
    <div className="h-full overflow-y-auto bg-white pb-8 pt-2">
      <Header title="Photos" />
      <div className="grid grid-cols-2 gap-2 px-4">
        {photos.map((photo) => (
          <figure
            key={photo.id}
            className="relative aspect-square overflow-hidden rounded-[22px] bg-zinc-100 [clip-path:inset(0_round_22px)]"
          >
            <img src={photo.url} alt="" className="h-full w-full rounded-[22px] object-cover" />
            <figcaption className="absolute inset-x-0 bottom-0 rounded-b-[22px] bg-black/45 p-2 text-[11px] text-white backdrop-blur">
              {photo.createdAt}
            </figcaption>
            <IconButton
              onClick={() => setPendingDelete(photo)}
              className="absolute right-2 top-2 bg-white/100"
              aria-label="Delete photo"
            >
              <Trash2 size={16} />
            </IconButton>
          </figure>
        ))}
      </div>
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        message="Delete this photo from the gallery?"
        onCancel={() => setPendingDelete(undefined)}
        onConfirm={() => {
          if (pendingDelete) deletePhoto(pendingDelete.id)
          setPendingDelete(undefined)
        }}
      />
    </div>
  )
}
