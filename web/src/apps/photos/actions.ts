import { nuiAction } from '../../lib/nuiAction'

export const photosActions = {
  delete: (photoId: string) => nuiAction('phone:photos:delete', { photoId }),
  view: (photoId: string) => nuiAction('phone:photos:view', { photoId }),
}
