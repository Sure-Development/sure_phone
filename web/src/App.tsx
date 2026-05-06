import { RouterProvider } from '@tanstack/react-router'
import { useCallback } from 'react'
import { z } from 'zod'
import { router } from './lib/router'
import { usePhoneStore } from './store/phoneStore'
import { useValidatedEvent } from './utils/useValidatedEvent'

const visibilitySchema = z.object({ visible: z.boolean() })
const profileSchema = z.object({ name: z.string(), number: z.string() })
const transactionSchema = z.object({
  id: z.string(),
  date: z.string(),
  time: z.string(),
  recipient: z.string(),
  amount: z.number(),
  balance: z.number().optional(),
  notify: z.boolean().optional(),
})
const notificationSchema = z.object({
  app: z.enum(['bank', 'message', 'call']),
  title: z.string(),
  body: z.string(),
  createdAt: z.string().optional(),
})

export default function App() {
  const setVisible = usePhoneStore((state) => state.setVisible)
  const hydrateProfile = usePhoneStore((state) => state.hydrateProfile)
  const addBankTransaction = usePhoneStore((state) => state.addBankTransaction)
  const pushNotification = usePhoneStore((state) => state.pushNotification)

  useValidatedEvent(
    'phone:visibility',
    visibilitySchema,
    useCallback(({ visible }) => setVisible(visible), [setVisible]),
  )
  useValidatedEvent(
    'phone:profile',
    profileSchema,
    useCallback((profile) => hydrateProfile(profile), [hydrateProfile]),
  )
  useValidatedEvent(
    'phone:bank:transaction',
    transactionSchema,
    useCallback(
      ({ balance, notify, ...transaction }) => {
        addBankTransaction(transaction, balance)
        if (notify) {
          pushNotification({
            app: 'bank',
            title: 'Sure Bank',
            body: `${transaction.recipient} ${transaction.amount >= 0 ? 'sent you' : 'received'} $${Math.abs(transaction.amount)}`,
          })
        }
      },
      [addBankTransaction, pushNotification],
    ),
  )
  useValidatedEvent(
    'phone:notification',
    notificationSchema,
    useCallback((notification) => pushNotification(notification), [pushNotification]),
  )

  return <RouterProvider router={router} />
}
