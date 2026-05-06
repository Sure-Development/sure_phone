import { nuiAction } from '../../lib/nuiAction'
import type { Contact } from '../../types/phone'

export const contactActions = {
  save: (contact: Contact) => nuiAction('phone:contacts:save', contact),
  remove: (contactId: string) => nuiAction('phone:contacts:remove', { contactId }),
}
