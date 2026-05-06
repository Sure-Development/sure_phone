import { Link } from '@tanstack/react-router'
import { useDrag } from 'react-dnd'
import type { AppMeta } from '../../../types/phone'
import type { AppDragItem, DragLocation } from '../types'

type DraggableAppIconProps = {
  app: AppMeta
  editable: boolean
  location: DragLocation
  dragEnabled?: boolean
  onDragStart?: () => void
}

export function DraggableAppIcon({ app, editable, location, dragEnabled = true, onDragStart }: DraggableAppIconProps) {
  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: 'APP_ICON',
      canDrag: () => dragEnabled,
      item: () => {
        onDragStart?.()
        return { app, location } satisfies AppDragItem
      },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
    }),
    [app, dragEnabled, location, onDragStart],
  )

  return (
    <Link
      ref={(node) => {
        drag(node)
      }}
      to={editable ? '.' : app.path}
      className={`group flex flex-col items-center gap-1 text-center ${isDragging ? 'opacity-35' : ''}`}
      onClick={(event) => {
        if (editable) event.preventDefault()
      }}
    >
      <span
        className={`relative grid h-[58px] w-[58px] place-items-center rounded-[16px] bg-gradient-to-br transition group-active:scale-95 ${app.accent} ${editable ? 'animate-[wiggle_0.22s_ease-in-out_infinite]' : ''}`}
      >
        <img src={app.iconUrl} className="h-[34px] w-[34px] object-contain" alt="" />
      </span>
      <span className="w-[72px] truncate text-[11px] font-medium text-white">{app.label}</span>
    </Link>
  )
}
