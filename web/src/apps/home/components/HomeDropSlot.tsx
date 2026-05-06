import { Pencil } from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import { useDrag, useDrop } from 'react-dnd'
import type { AppDragItem, AppGroup, HomeItem } from '../types'
import { isGroup } from '../types'

type HomeDropSlotProps = {
  item: HomeItem
  index: number
  editable: boolean
  children: ReactNode
  onMoveApp: (dragItem: AppDragItem, targetIndex: number, mode: 'before' | 'after' | 'group') => void
  onDragStart?: () => void
  onOpenEditor: (group: AppGroup) => void
}

export function HomeDropSlot({
  item,
  index,
  editable,
  children,
  onMoveApp,
  onDragStart,
  onOpenEditor,
}: HomeDropSlotProps) {
  const elementRef = useRef<HTMLDivElement>(null)
  const modeRef = useRef<'before' | 'after' | 'group'>('after')
  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: 'APP_ICON',
      canDrag: () => !isGroup(item),
      item: () => {
        if (isGroup(item)) return null
        onDragStart?.()
        return { app: item, location: { type: 'root', index } } satisfies AppDragItem
      },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
    }),
    [index, item, onDragStart],
  )
  const [{ isOver, mode }, drop] = useDrop(
    () => ({
      accept: 'APP_ICON',
      canDrop: () => true,
      collect: (monitor) => {
        const offset = monitor.getClientOffset()
        const rect = elementRef.current?.getBoundingClientRect()

        if (!monitor.isOver({ shallow: true }) || !offset || !rect) return { isOver: false, mode: undefined }

        const x = (offset.x - rect.left) / rect.width
        const dropMode = isGroup(item) || (x > 0.25 && x < 0.75) ? 'group' : x <= 0.25 ? 'before' : 'after'
        modeRef.current = dropMode
        return { isOver: true, mode: dropMode as 'before' | 'after' | 'group' }
      },
      drop: (dragItem: AppDragItem) => {
        if (dragItem.location.type === 'root' && dragItem.location.index === index) return
        onMoveApp(dragItem, index, modeRef.current)
      },
    }),
    [editable, index, item, onMoveApp],
  )
  return (
    <div
      ref={(node) => {
        elementRef.current = node
        drag(drop(node))
      }}
      className={`relative ${isDragging ? 'opacity-35' : ''}`}
    >
      {children}
      {editable && isGroup(item) && (
        <button
          onClick={() => onOpenEditor(item)}
          className="absolute -right-1 -top-2 grid h-6 w-6 place-items-center rounded-full bg-white text-zinc-950 shadow"
        >
          <Pencil size={13} />
        </button>
      )}
      {isOver && editable && (
        <div
          className={`pointer-events-none absolute inset-0 rounded-[18px] border-2 border-white/85 ${mode === 'group' ? 'bg-white/20' : 'bg-white/10'}`}
        />
      )}
    </div>
  )
}
