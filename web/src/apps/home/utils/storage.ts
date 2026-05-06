import { apps as seedApps } from '../../../consts/apps'
import type { AppMeta } from '../../../types/phone'
import type { AppGroup, HomeItem } from '../types'
import { isGroup } from '../types'
import { normalizeGroups } from './layout'

const storageKey = 'sure_phone:home-layout'

const appById = new Map(seedApps.map((app) => [app.id, app]))

type StoredHomeItem =
  | {
      type: 'app'
      id: AppMeta['id']
    }
  | {
      type: 'group'
      id: string
      name: string
      color: string
      apps: AppMeta['id'][]
    }

export const loadHomeLayout = (): HomeItem[] => {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return seedApps

    const stored = JSON.parse(raw) as StoredHomeItem[]
    const used = new Set<AppMeta['id']>()
    const restored = stored.flatMap((item): HomeItem[] => {
      if (item.type === 'app') {
        const app = appById.get(item.id)
        if (!app || used.has(app.id)) return []
        used.add(app.id)
        return [app]
      }

      const groupApps = item.apps.flatMap((id): AppMeta[] => {
        const app = appById.get(id)
        if (!app || used.has(app.id)) return []
        used.add(app.id)
        return [app]
      })

      if (groupApps.length === 0) return []

      return [
        {
          id: item.id,
          name: item.name,
          color: item.color,
          apps: groupApps,
        } satisfies AppGroup,
      ]
    })
    const missing = seedApps.filter((app) => !used.has(app.id))

    return normalizeGroups([...restored, ...missing])
  } catch {
    return seedApps
  }
}

export const saveHomeLayout = (items: HomeItem[]) => {
  const stored = items.map((item): StoredHomeItem => {
    if (!isGroup(item)) return { type: 'app', id: item.id }

    return {
      type: 'group',
      id: item.id,
      name: item.name,
      color: item.color,
      apps: item.apps.map((app) => app.id),
    }
  })

  localStorage.setItem(storageKey, JSON.stringify(stored))
}
