import { useDragLayer } from 'react-dnd'
import type { AppDragItem } from '../types'

export function HomeDragLayer() {
  const { item, isDragging, offset } = useDragLayer((monitor) => ({
    item: monitor.getItem<AppDragItem | null>(),
    isDragging: monitor.isDragging(),
    offset: monitor.getSourceClientOffset(),
  }))

  if (!isDragging || !item || !offset) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999]">
      <div
        className="flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 text-center"
        style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
      >
        <span
          className={`grid h-[58px] w-[58px] place-items-center rounded-[16px] bg-gradient-to-br ${item.app.accent}`}
        >
          <img src={item.app.iconUrl} className="h-[34px] w-[34px] object-contain" alt="" />
        </span>
        <span className="w-[72px] truncate text-[11px] font-medium text-white">{item.app.label}</span>
      </div>
    </div>
  )
}
