import { Link } from '@tanstack/react-router'
import type { AppMeta } from '../types/phone'

export function AppIcon({ app, editable = false }: { app: AppMeta; editable?: boolean }) {
  return (
    <Link to={app.path} className="group flex flex-col items-center gap-1 text-center">
      <span
        className={`relative grid h-[58px] w-[58px] place-items-center rounded-[16px] bg-gradient-to-br transition group-active:scale-95 ${app.accent} ${editable ? 'animate-[wiggle_0.22s_ease-in-out_infinite]' : ''}`}
      >
        <img src={app.iconUrl} className="h-[34px] w-[34px] object-contain" alt="" />
      </span>
      <span className="w-[72px] truncate text-[11px] font-medium text-white">{app.label}</span>
    </Link>
  )
}
