import { Field, Pane, PrimaryButton } from '../../../components/ui'
import type { SocialProfile } from '../../../types/phone'

type XProfileCardProps = {
  profile?: SocialProfile
  editable?: boolean
  name?: string
  handle?: string
  imageUrl?: string
  postCount?: number
  onNameChange?: (value: string) => void
  onHandleChange?: (value: string) => void
  onImageUrlChange?: (value: string) => void
  onSelectGallery?: () => void
}

export function XProfileCard({
  profile,
  editable,
  name = profile?.name ?? '',
  handle = profile?.handle ?? '',
  imageUrl = profile?.avatarUrl ?? '',
  postCount = 0,
  onNameChange,
  onHandleChange,
  onImageUrlChange,
  onSelectGallery,
}: XProfileCardProps) {
  return (
    <Pane className="bg-zinc-950 text-white">
      <div className="h-24 rounded-[24px] bg-gradient-to-br from-zinc-700 to-zinc-950" />
      <img src={imageUrl} className="-mt-8 h-20 w-20 rounded-full border-4 border-zinc-950 object-cover" alt="" />
      {editable ? (
        <div className="mt-3 space-y-2">
          <Field value={name} onChange={(event) => onNameChange?.(event.target.value)} />
          <Field value={handle} onChange={(event) => onHandleChange?.(event.target.value)} />
          <Field
            value={imageUrl}
            onChange={(event) => onImageUrlChange?.(event.target.value)}
            placeholder="Profile image URL"
          />
          <PrimaryButton onClick={onSelectGallery} className="w-full bg-white text-black shadow-none">
            Select From Gallery
          </PrimaryButton>
          <p className="text-sm text-zinc-500">{postCount} posts</p>
        </div>
      ) : (
        <>
          <p className="mt-3 text-xl font-bold">{name}</p>
          <p className="text-sm text-zinc-500">{handle}</p>
          <p className="mt-3 text-sm leading-5 text-zinc-300">{profile?.bio}</p>
          <div className="mt-4 flex gap-5 text-sm">
            <span>
              <b>{profile?.following}</b> <span className="text-zinc-500">Following</span>
            </span>
            <span>
              <b>{profile?.followers}</b> <span className="text-zinc-500">Followers</span>
            </span>
          </div>
        </>
      )}
    </Pane>
  )
}
