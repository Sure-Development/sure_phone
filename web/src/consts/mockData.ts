import type {
  BankState,
  Contact,
  InstagramPost,
  Photo,
  Profile,
  SettingsState,
  SocialProfile,
  Story,
  Tweet,
} from '../types/phone'

export const defaultProfile: Profile = {
  name: 'Alex Rivera',
  number: '555-0198',
}

export const defaultContacts: Contact[] = [
  {
    id: 'maya',
    name: 'Maya Chen',
    gameNumber: '241',
    imageUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop',
  },
  {
    id: 'noah',
    name: 'Noah Brooks',
    gameNumber: '118',
    imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop',
  },
  {
    id: 'lena',
    name: 'Lena Ortiz',
    gameNumber: '602',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop',
  },
]

export const defaultBank: BankState = {
  balance: 128450,
  transactions: [
    { id: 'tx-1', date: '2026-05-06', time: '03:22', recipient: 'Maya Chen', amount: -2500 },
    { id: 'tx-2', date: '2026-05-05', time: '22:10', recipient: 'Downtown Payroll', amount: 18500 },
    { id: 'tx-3', date: '2026-05-04', time: '16:48', recipient: 'Noah Brooks', amount: -900 },
  ],
}

export const defaultSettings: SettingsState = {
  scale: 1,
  wallpaper: 'linear-gradient(145deg, #10131c, #30445d 48%, #e1a95f)',
  ringtone: 'Opening',
}

export const socialProfiles: SocialProfile[] = [
  {
    id: 'maya',
    name: 'Maya Chen',
    handle: '@maya',
    avatarUrl: defaultContacts[0].imageUrl,
    bio: 'Street photos, late-night coffee, and LS sunsets.',
    followers: 1240,
    following: 312,
  },
  {
    id: 'noah',
    name: 'Noah Brooks',
    handle: '@noah',
    avatarUrl: defaultContacts[1].imageUrl,
    bio: 'Cars, cameras, and clean routes through the city.',
    followers: 886,
    following: 204,
  },
  {
    id: 'lena',
    name: 'Lena Ortiz',
    handle: '@lena',
    avatarUrl: defaultContacts[2].imageUrl,
    bio: 'Portraits and stories from downtown Los Santos.',
    followers: 1588,
    following: 441,
  },
]

export const wallpapers = [
  'linear-gradient(145deg, #10131c, #30445d 48%, #e1a95f)',
  'linear-gradient(145deg, #0f172a, #0f766e 54%, #f8fafc)',
  'linear-gradient(145deg, #111827, #7c2d12 55%, #facc15)',
]

export const ringtones = ['Opening', 'Reflection', 'Signal', 'Pulse', 'Night Drive']

export const stories: Story[] = [
  {
    id: 'story-1',
    author: 'Maya',
    imageUrl: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=600&auto=format&fit=crop',
  },
  {
    id: 'story-2',
    author: 'Noah',
    imageUrl: 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=600&auto=format&fit=crop',
  },
  {
    id: 'story-3',
    author: 'Lena',
    imageUrl: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=600&auto=format&fit=crop',
  },
]

export const instagramPosts: InstagramPost[] = [
  {
    id: 'ig-1',
    author: 'Maya Chen',
    avatarUrl: defaultContacts[0].imageUrl,
    imageUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=700&auto=format&fit=crop',
    caption: 'Late run through Vinewood.',
    likes: 231,
  },
  {
    id: 'ig-2',
    author: 'Lena Ortiz',
    avatarUrl: defaultContacts[2].imageUrl,
    imageUrl: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=700&auto=format&fit=crop',
    caption: 'New lens, clean sky.',
    likes: 184,
  },
]

export const tweets: Tweet[] = [
  {
    id: 'tw-1',
    author: 'Downtown Scanner',
    handle: '@scanner',
    body: 'Traffic is backed up near Legion Square. Take the canals if you are headed south.',
    stats: '42 reposts',
  },
  {
    id: 'tw-2',
    author: 'Bean Machine',
    handle: '@beanmachine',
    body: 'First ten customers after midnight get a free espresso. No masks at the counter.',
    stats: '18 replies',
  },
  {
    id: 'tw-3',
    author: 'LS Customs',
    handle: '@lscustoms',
    body: 'Pearlescent paint is doing most of the work tonight.',
    stats: '77 likes',
  },
]

export const defaultPhotos: Photo[] = [
  {
    id: 'photo-1',
    url: 'https://images.unsplash.com/photo-1518391846015-55a9cc003b25?w=700&auto=format&fit=crop',
    createdAt: '2026-05-06 03:01',
  },
]
