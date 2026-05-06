import { Folder } from 'lucide-react'
import { useCallback, useMemo, useRef, useState } from 'react'
import { DndProvider, useDrop } from 'react-dnd'
import { TouchBackend } from 'react-dnd-touch-backend'
import { AppIcon } from '../../../components/AppIcon'
import { CustomSelect, Field, Modal, PrimaryButton } from '../../../components/ui'
import { apps as seedApps } from '../../../consts/apps'
import { AppGroupIcon } from '../components/AppGroupIcon'
import { DraggableAppIcon } from '../components/DraggableAppIcon'
import { GroupOutDropZone } from '../components/GroupOutDropZone'
import { HomeDragLayer } from '../components/HomeDragLayer'
import { HomeDropSlot } from '../components/HomeDropSlot'
import type { AppDragItem, AppGroup, HomeItem } from '../types'
import { isGroup } from '../types'
import {
  addAppToGroup,
  groupAppsAtRoot,
  insertAppAtRoot,
  normalizeGroups,
  removeAppFromLocation,
} from '../utils/layout'
import { loadHomeLayout, saveHomeLayout } from '../utils/storage'

const colors = [
  { label: 'Graphite', value: '#3a3a3c' },
  { label: 'Blue', value: '#0a84ff' },
  { label: 'Pink', value: '#ff2d55' },
  { label: 'Green', value: '#34c759' },
]

export function HomePage() {
  return (
    <DndProvider backend={TouchBackend} options={{ enableMouseEvents: true }}>
      <HomeContent />
      <HomeDragLayer />
    </DndProvider>
  )
}

function HomeContent() {
  const [items, setItems] = useState<HomeItem[]>(loadHomeLayout)
  const [editMode, setEditMode] = useState(false)
  const [openGroupId, setOpenGroupId] = useState<string | undefined>()
  const [editingGroup, setEditingGroup] = useState<AppGroup | undefined>()
  const timer = useRef<number | undefined>(undefined)
  const openGroup = useMemo(
    () => items.find((item): item is AppGroup => isGroup(item) && item.id === openGroupId),
    [items, openGroupId],
  )

  const startHold = () => {
    timer.current = window.setTimeout(() => setEditMode(true), 450)
  }

  const stopHold = () => {
    window.clearTimeout(timer.current)
  }

  const moveApp = useCallback((dragItem: AppDragItem, targetIndex: number, mode: 'before' | 'after' | 'group') => {
    setItems((current) => {
      const { items: withoutSource, removed } = removeAppFromLocation(current, dragItem.location)
      if (!removed) return current

      let resolvedIndex = targetIndex
      if (dragItem.location.type === 'root' && dragItem.location.index < targetIndex) resolvedIndex -= 1
      const target = withoutSource[resolvedIndex]

      if (mode === 'group' && target && isGroup(target)) {
        const next = addAppToGroup(withoutSource, removed, target.id)
        saveHomeLayout(next)
        return next
      }

      if (mode === 'group' && target && !isGroup(target)) {
        const next = groupAppsAtRoot(withoutSource, removed, resolvedIndex)
        saveHomeLayout(next)
        return next
      }

      const insertIndex = mode === 'before' ? resolvedIndex : resolvedIndex + 1
      const next = insertAppAtRoot(withoutSource, removed, insertIndex)
      saveHomeLayout(next)
      return next
    })
  }, [])

  const moveAppToEnd = useCallback((dragItem: AppDragItem) => {
    setItems((current) => {
      const { items: withoutSource, removed } = removeAppFromLocation(current, dragItem.location)
      if (!removed) return current
      const next = insertAppAtRoot(withoutSource, removed, withoutSource.length)
      saveHomeLayout(next)
      return next
    })
  }, [])

  const moveAppOutOfGroup = useCallback((dragItem: AppDragItem) => {
    setItems((current) => {
      if (dragItem.location.type !== 'group') return current
      const location = dragItem.location
      const groupIndex = current.findIndex((item) => isGroup(item) && item.id === location.groupId)
      const { items: withoutSource, removed } = removeAppFromLocation(current, location)
      if (!removed) return current
      const next = insertAppAtRoot(withoutSource, removed, groupIndex + 1)
      saveHomeLayout(next)
      return next
    })
  }, [])

  const [, dropHome] = useDrop(
    () => ({
      accept: 'APP_ICON',
      canDrop: () => true,
      drop: (dragItem: AppDragItem, monitor) => {
        if (monitor.didDrop()) return
        moveAppToEnd(dragItem)
      },
    }),
    [editMode, moveAppToEnd],
  )

  const renderItem = (item: HomeItem, index: number) => (
    <HomeDropSlot
      key={isGroup(item) ? item.id : item.id}
      item={item}
      index={index}
      editable={editMode}
      onMoveApp={moveApp}
      onDragStart={() => setEditMode(true)}
      onOpenEditor={setEditingGroup}
    >
      <div onMouseDown={startHold} onMouseUp={stopHold} onMouseLeave={stopHold}>
        {isGroup(item) ? (
          <AppGroupIcon group={item} editable={editMode} onOpen={() => setOpenGroupId(item.id)} />
        ) : (
          <DraggableAppIcon app={item} editable={editMode} dragEnabled={false} location={{ type: 'root', index }} />
        )}
      </div>
    </HomeDropSlot>
  )

  return (
    <div
      ref={(node) => {
        dropHome(node)
      }}
      className="flex h-full flex-col justify-between px-6 pb-7 pt-8"
    >
      <div className="grid grid-cols-4 gap-x-5 gap-y-6">{items.map(renderItem)}</div>
      <div className="mx-auto grid w-full grid-cols-4 gap-4 rounded-[30px] bg-white/20 p-3 backdrop-blur-xl">
        {seedApps.slice(1, 5).map((app) => (
          <AppIcon key={app.id} app={app} editable={editMode} />
        ))}
      </div>
      {editMode && (
        <button
          onClick={() => setEditMode(false)}
          className="absolute right-6 top-14 rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-950"
        >
          Done
        </button>
      )}
      <Modal open={Boolean(openGroup)} title={openGroup?.name ?? 'Group'} onClose={() => setOpenGroupId(undefined)}>
        <div className="grid grid-cols-4 gap-4">
          {openGroup?.apps.map((app, index) => (
            <DraggableAppIcon
              key={app.id}
              app={app}
              editable={editMode}
              location={{ type: 'group', groupId: openGroup.id, index }}
              onDragStart={() => setEditMode(true)}
            />
          ))}
        </div>
        {openGroup && <GroupOutDropZone groupId={openGroup.id} onDropApp={moveAppOutOfGroup} />}
      </Modal>
      <Modal open={Boolean(editingGroup)} title="Edit Group" onClose={() => setEditingGroup(undefined)}>
        {editingGroup && (
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-zinc-500">
              <Folder size={18} />
              <span className="text-sm">Name and color can be changed by the customer.</span>
            </div>
            <Field
              value={editingGroup.name}
              onChange={(event) => setEditingGroup({ ...editingGroup, name: event.target.value })}
            />
            <CustomSelect
              value={editingGroup.color}
              onChange={(color) => setEditingGroup({ ...editingGroup, color })}
              options={colors}
            />
            <PrimaryButton
              className="w-full"
              onClick={() => {
                setItems((current) => {
                  const next = normalizeGroups(
                    current.map((item) => (isGroup(item) && item.id === editingGroup.id ? editingGroup : item)),
                  )
                  saveHomeLayout(next)
                  return next
                })
                setEditingGroup(undefined)
              }}
            >
              Save Group
            </PrimaryButton>
          </div>
        )}
      </Modal>
    </div>
  )
}
