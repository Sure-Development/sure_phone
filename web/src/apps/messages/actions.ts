import { nuiAction } from '../../lib/nuiAction'

export const messagesActions = {
  send: (payload: unknown) => nuiAction('phone:messages:send', payload),
  delete: (messageId: string) => nuiAction('phone:messages:delete', { messageId }),
  openChat: (contactId: string) => nuiAction('phone:messages:openChat', { contactId }),
}
