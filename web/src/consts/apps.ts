import type { AppMeta } from '../types/phone'

const baseApps: AppMeta[] = [
  {
    id: 'contacts',
    label: 'Contact',
    path: '/contacts',
    accent: 'from-slate-100 to-slate-300 text-slate-900',
    iconUrl: 'https://img.icons8.com/ios-filled/100/ffffff/contacts.webp',
  },
  {
    id: 'call',
    label: 'Call',
    path: '/call',
    accent: 'from-emerald-400 to-green-600 text-white',
    iconUrl: 'https://img.icons8.com/ios-filled/100/ffffff/phone.webp',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    path: '/instagram',
    accent: 'from-fuchsia-500 via-rose-500 to-amber-400 text-white',
    iconUrl: 'https://img.icons8.com/ios-filled/100/ffffff/instagram-new.webp',
  },
  {
    id: 'x',
    label: 'X',
    path: '/x',
    accent: 'from-zinc-800 to-black text-white',
    iconUrl: 'https://img.icons8.com/ios-filled/100/ffffff/twitterx.webp',
  },
  {
    id: 'messages',
    label: 'Message',
    path: '/messages',
    accent: 'from-lime-400 to-emerald-500 text-white',
    iconUrl: 'https://img.icons8.com/ios-filled/100/ffffff/sms.webp',
  },
  {
    id: 'bank',
    label: 'Bank',
    path: '/bank',
    accent: 'from-sky-400 to-blue-700 text-white',
    iconUrl: 'https://img.icons8.com/ios-filled/100/ffffff/bank.webp',
  },
  {
    id: 'calculator',
    label: 'Calculator',
    path: '/calculator',
    accent: 'from-zinc-100 to-zinc-300 text-zinc-950',
    iconUrl: 'https://img.icons8.com/ios-filled/100/111111/calculator.webp',
  },
  {
    id: 'camera',
    label: 'Camera',
    path: '/camera',
    accent: 'from-zinc-100 to-zinc-400 text-zinc-950',
    iconUrl: 'https://img.icons8.com/ios-filled/100/ffffff/camera.webp',
  },
  {
    id: 'settings',
    label: 'Setting',
    path: '/settings',
    accent: 'from-zinc-500 to-zinc-800 text-white',
    iconUrl: 'https://img.icons8.com/ios-filled/100/ffffff/settings.webp',
  },
  {
    id: 'photos',
    label: 'Photo',
    path: '/photos',
    accent: 'from-yellow-300 via-pink-400 to-cyan-400 text-white',
    iconUrl: 'https://img.icons8.com/ios-filled/100/ffffff/google-photos.webp',
  },
]

export const apps: AppMeta[] = import.meta.env.DEV
  ? [
      ...baseApps,
      {
        id: 'devtools',
        label: 'Dev Tool',
        path: '/devtools',
        accent: 'from-indigo-500 to-violet-700 text-white',
        iconUrl: 'https://img.icons8.com/ios-filled/100/ffffff/source-code.webp',
      },
    ]
  : baseApps
