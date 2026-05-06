import type { AppMeta } from '../../../types/phone'
import type { AppGroup, DragLocation, HomeItem } from '../types'
import { isGroup } from '../types'

export const normalizeGroups = (items: HomeItem[]) =>
  items.flatMap((item): HomeItem[] => {
    if (!isGroup(item)) return [item]
    if (item.apps.length === 0) return []
    if (item.apps.length === 1) return [item.apps[0]]
    return [item]
  })

export const removeAppFromLocation = (items: HomeItem[], location: DragLocation) => {
  let removed: AppMeta | undefined
  const next = items
    .map((item, index): HomeItem | undefined => {
      if (location.type === 'root' && index === location.index && !isGroup(item)) {
        removed = item
        return undefined
      }

      if (location.type === 'group' && isGroup(item) && item.id === location.groupId) {
        const apps = [...item.apps]
        removed = apps.splice(location.index, 1)[0]
        return { ...item, apps }
      }

      return item
    })
    .filter((item): item is HomeItem => Boolean(item))

  return { items: normalizeGroups(next), removed }
}

export const insertAppAtRoot = (items: HomeItem[], app: AppMeta, targetIndex: number) => {
  const next = [...items]
  const index = Math.max(0, Math.min(targetIndex, next.length))
  next.splice(index, 0, app)
  return normalizeGroups(next)
}

export const groupAppsAtRoot = (items: HomeItem[], moving: AppMeta, targetIndex: number) =>
  normalizeGroups(
    items.map((item, index) => {
      if (index !== targetIndex || isGroup(item)) return item

      return {
        id: `group-${Date.now()}`,
        name: 'New Group',
        color: '#3a3a3c',
        apps: [item, moving],
      } satisfies AppGroup
    }),
  )

export const addAppToGroup = (items: HomeItem[], app: AppMeta, groupId: string) =>
  normalizeGroups(
    items.map((item) => {
      if (!isGroup(item) || item.id !== groupId || item.apps.some((current) => current.id === app.id)) return item
      return { ...item, apps: [...item.apps, app] }
    }),
  )
