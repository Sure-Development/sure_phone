import { usePhoneStore } from '../../../store/phoneStore'

type GalleryPickerProps = {
  onSelect: (url: string) => void
}

export function GalleryPicker({ onSelect }: GalleryPickerProps) {
  const photos = usePhoneStore((state) => state.photos)

  return (
    <div className="grid grid-cols-3 gap-2">
      {photos.map((photo) => (
        <button key={photo.id} onClick={() => onSelect(photo.url)}>
          <img src={photo.url} className="aspect-square rounded-2xl object-cover" alt="" />
        </button>
      ))}
    </div>
  )
}
