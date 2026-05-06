import { Plus } from 'lucide-react'
import type { Story } from '../../../types/phone'

type StoryRailProps = {
  stories: Story[]
  onAdd: () => void
  onView: (storyId: string, index: number) => void
}

export function StoryRail({ stories, onAdd, onView }: StoryRailProps) {
  return (
    <div className="mb-4 flex gap-4 overflow-x-auto px-4">
      <button className="shrink-0 text-center" onClick={onAdd}>
        <span className="grid h-[70px] w-[70px] place-items-center overflow-hidden rounded-full bg-zinc-100">
          <Plus size={22} />
        </span>
        <span className="mt-1 block w-[70px] truncate text-[11px]">Your story</span>
      </button>
      {stories.map((story, index) => (
        <button key={story.id} onClick={() => onView(story.id, index)} className="shrink-0 text-center">
          <span className="block h-[70px] w-[70px] overflow-hidden rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 p-[3px]">
            <img
              src={story.imageUrl}
              className="h-full w-full rounded-full border-[3px] border-white object-cover"
              alt=""
            />
          </span>
          <span className="mt-1 block w-[70px] truncate text-[11px]">{story.author}</span>
        </button>
      ))}
    </div>
  )
}
