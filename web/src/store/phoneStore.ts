import { create } from 'zustand'
import { defaultBank, defaultContacts, defaultPhotos, defaultProfile, defaultSettings } from '../consts/mockData'
import { nuiAction } from '../lib/nuiAction'
import type {
  BankState,
  Contact,
  Message,
  NotificationApp,
  PhoneNotification,
  Photo,
  Profile,
  SettingsState,
  Transaction,
} from '../types/phone'

interface PhoneStore {
  visible: boolean
  profile: Profile
  contacts: Contact[]
  messages: Message[]
  bank: BankState
  photos: Photo[]
  settings: SettingsState
  notifications: PhoneNotification[]
  selectedChatContactId?: string
  callIntent?: { number: string; video: boolean; nonce: number }
  setVisible: (visible: boolean) => void
  hydrateProfile: (profile: Profile) => void
  addBankTransaction: (transaction: Transaction, balance?: number) => void
  upsertContact: (contact: Contact) => void
  deleteContact: (id: string) => void
  sendMessage: (message: Omit<Message, 'id' | 'createdAt'>) => void
  deleteMessage: (id: string) => void
  transfer: (recipient: string, amount: number) => void
  addPhoto: (url: string) => void
  deletePhoto: (id: string) => void
  updateSettings: (settings: Partial<SettingsState>) => void
  setProfile: (profile: Profile) => void
  openChat: (contactId: string) => void
  startCall: (number: string, video?: boolean) => void
  pushNotification: (notification: Omit<PhoneNotification, 'id' | 'createdAt'> & { createdAt?: string }) => void
  clearNotificationsByApp: (app: NotificationApp) => void
}

const nowStamp = () => new Date().toLocaleString('en-US', { hour12: false })
const id = (prefix: string) => `${prefix}-${crypto.randomUUID?.() ?? Math.random().toString(36).slice(2)}`
const notificationStorageKey = 'sure_phone:notifications'
const defaultNotifications: PhoneNotification[] = [
  { id: 'notif-call', title: 'Maya Chen', body: 'Missed voice call', app: 'call', createdAt: 'now' },
  { id: 'notif-transfer', title: 'Sure Bank', body: 'Maya Chen transferred $900', app: 'bank', createdAt: '2m' },
  {
    id: 'notif-message',
    title: 'Messages',
    body: 'Maya Chen: Send me your location.',
    app: 'message',
    createdAt: '5m',
  },
]

const loadNotifications = () => {
  try {
    const raw = localStorage.getItem(notificationStorageKey)
    if (!raw) return defaultNotifications
    return JSON.parse(raw) as PhoneNotification[]
  } catch {
    return defaultNotifications
  }
}

const saveNotifications = (notifications: PhoneNotification[]) => {
  localStorage.setItem(notificationStorageKey, JSON.stringify(notifications))
}

export const usePhoneStore = create<PhoneStore>((set) => ({
  visible: import.meta.env.DEV,
  profile: defaultProfile,
  contacts: defaultContacts,
  messages: [
    {
      id: 'msg-1',
      contactId: 'maya',
      sender: 'them',
      body: 'Send me your location when you arrive.',
      kind: 'text',
      createdAt: '03:10',
    },
    {
      id: 'msg-2',
      contactId: 'maya',
      sender: 'me',
      body: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=500&auto=format&fit=crop',
      kind: 'image',
      createdAt: '03:12',
    },
  ],
  bank: defaultBank,
  photos: defaultPhotos,
  settings: defaultSettings,
  notifications: loadNotifications(),
  selectedChatContactId: undefined,
  setVisible: (visible) => set({ visible }),
  hydrateProfile: (profile) => set({ profile }),
  addBankTransaction: (transaction, balance) =>
    set((state) => ({
      bank: {
        balance: balance ?? state.bank.balance + transaction.amount,
        transactions: [transaction, ...state.bank.transactions.filter((item) => item.id !== transaction.id)],
      },
    })),
  upsertContact: (contact) => {
    nuiAction('phone:contacts:upsert', contact)
    set((state) => ({
      contacts: state.contacts.some((item) => item.id === contact.id)
        ? state.contacts.map((item) => (item.id === contact.id ? contact : item))
        : [contact, ...state.contacts],
    }))
  },
  deleteContact: (contactId) => {
    nuiAction('phone:contacts:delete', { contactId })
    set((state) => ({ contacts: state.contacts.filter(({ id }) => id !== contactId) }))
  },
  sendMessage: (message) => {
    nuiAction('phone:messages:send', message)
    set((state) => ({
      messages: [
        ...state.messages,
        {
          ...message,
          id: id('msg'),
          createdAt: new Date().toLocaleTimeString('en-US', { hour12: false }),
        },
      ],
    }))
  },
  deleteMessage: (messageId) => {
    nuiAction('phone:messages:delete', { messageId })
    set((state) => ({
      messages: state.messages.map((message) =>
        message.id === messageId && message.sender === 'me' ? { ...message, deleted: true } : message,
      ),
    }))
  },
  transfer: (recipient, amount) => {
    nuiAction('phone:bank:transfer', { recipient, amount })
    set((state) => {
      const [date = '', time = ''] = nowStamp().replace(',', '').split(' ')

      return {
        bank: {
          balance: state.bank.balance - amount,
          transactions: [
            { id: id('tx'), date, time, recipient, amount: -Math.abs(amount) },
            ...state.bank.transactions,
          ],
        },
      }
    })
  },
  addPhoto: (url) => {
    nuiAction('phone:photos:add', { url })
    set((state) => ({
      photos: [{ id: id('photo'), url, createdAt: nowStamp() }, ...state.photos],
    }))
  },
  deletePhoto: (photoId) => {
    nuiAction('phone:photos:delete', { photoId })
    set((state) => ({ photos: state.photos.filter(({ id }) => id !== photoId) }))
  },
  updateSettings: (settings) => {
    nuiAction('phone:settings:update', settings)
    set((state) => ({ settings: { ...state.settings, ...settings } }))
  },
  setProfile: (profile) => {
    nuiAction('phone:profile:update', profile)
    set({ profile })
  },
  openChat: (contactId) => {
    nuiAction('phone:messages:openChat', { contactId })
    set({ selectedChatContactId: contactId })
  },
  startCall: (number, video = false) => {
    nuiAction('phone:call:start', { number, video })
    set({ callIntent: { number, video, nonce: Date.now() } })
  },
  pushNotification: (notification) =>
    set((state) => {
      const notifications = [
        { ...notification, id: id('notif'), createdAt: notification.createdAt ?? 'now' },
        ...state.notifications,
      ]
      saveNotifications(notifications)
      return { notifications }
    }),
  clearNotificationsByApp: (app) =>
    set((state) => {
      const notifications = state.notifications.filter((notification) => notification.app !== app)
      saveNotifications(notifications)
      return { notifications }
    }),
}))
