import { nuiAction } from '../../lib/nuiAction'

export const settingsActions = {
  update: (payload: unknown) => nuiAction('phone:settings:update', payload),
}
