import { nuiAction } from '../../lib/nuiAction'

export const callActions = {
  start: (number: string, video: boolean) => nuiAction('phone:call:start', { number, video }),
}
