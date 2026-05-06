import { useDrop } from 'react-dnd'
import type { AppDragItem } from '../types'

type GroupOutDropZoneProps = {
  groupId: string
  onDropApp: (dragItem: AppDragItem) => void
}

export function GroupOutDropZone({ groupId, onDropApp }: GroupOutDropZoneProps) {
  const [{ isOver }, drop] = useDrop(
    () => ({
      accept: 'APP_ICON',
      canDrop: (dragItem: AppDragItem) => dragItem.location.type === 'group' && dragItem.location.groupId === groupId,
      drop: onDropApp,
      collect: (monitor) => ({
        isOver: monitor.isOver({ shallow: true }),
      }),
    }),
    [groupId, onDropApp],
  )

  return (
    <div
      ref={(node) => {
        drop(node)
      }}
      className={`mt-4 rounded-[22px] border border-dashed p-4 text-center text-sm font-semibold transition ${
        isOver ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-zinc-200 bg-zinc-50 text-zinc-500'
      }`}
    >
      Drag here to move out of group
    </div>
  )
}
