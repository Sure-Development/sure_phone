import { nuiAction } from '../../lib/nuiAction'

export const bankActions = {
  transfer: (recipient: string, amount: number) => nuiAction('phone:bank:transfer', { recipient, amount }),
}
