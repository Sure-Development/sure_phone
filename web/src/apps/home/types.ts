import type { AppMeta } from '../../types/phone'

export interface AppGroup {
  id: string
  name: string
  color: string
  apps: AppMeta[]
}

export type HomeItem = AppMeta | AppGroup

export type DragLocation =
  | {
      type: 'root'
      index: number
    }
  | {
      type: 'group'
      groupId: string
      index: number
    }

export interface AppDragItem {
  app: AppMeta
  location: DragLocation
}

export const isGroup = (item: HomeItem): item is AppGroup => 'apps' in item
