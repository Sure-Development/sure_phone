export type AppId =
  | 'contacts'
  | 'call'
  | 'instagram'
  | 'x'
  | 'messages'
  | 'bank'
  | 'camera'
  | 'settings'
  | 'photos'
  | 'calculator'
  | 'devtools'

export interface Contact {
  id: string
  name: string
  gameNumber: string
  imageUrl: string
}

export interface Message {
  id: string
  contactId: string
  sender: 'me' | 'them'
  body: string
  kind: 'text' | 'image' | 'location'
  createdAt: string
  deleted?: boolean
}

export interface Transaction {
  id: string
  date: string
  time: string
  recipient: string
  amount: number
}

export type NotificationApp = 'bank' | 'message' | 'call'

export interface PhoneNotification {
  id: string
  title: string
  body: string
  app: NotificationApp
  createdAt: string
}

export interface Photo {
  id: string
  url: string
  createdAt: string
}

export interface Profile {
  name: string
  number: string
}

export interface SettingsState {
  scale: number
  wallpaper: string
  ringtone: string
}

export interface SocialProfile {
  id: string
  name: string
  handle: string
  avatarUrl: string
  bio: string
  followers: number
  following: number
}

export interface BankState {
  balance: number
  transactions: Transaction[]
}

export interface Story {
  id: string
  author: string
  imageUrl: string
}

export interface InstagramPost {
  id: string
  author: string
  avatarUrl: string
  imageUrl: string
  caption: string
  likes: number
}

export interface Tweet {
  id: string
  author: string
  handle: string
  body: string
  stats: string
}

export interface AppMeta {
  id: AppId
  label: string
  path: string
  accent: string
  iconUrl: string
}
