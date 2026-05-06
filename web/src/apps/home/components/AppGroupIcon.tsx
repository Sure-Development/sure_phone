import type { AppGroup } from '../types'

type AppGroupIconProps = {
  group: AppGroup
  editable: boolean
  onOpen: () => void
}

export function AppGroupIcon({ group, editable, onOpen }: AppGroupIconProps) {
  return (
    <button onClick={onOpen} className="group flex flex-col items-center gap-1 text-center">
      <span
        className={`grid h-[58px] w-[58px] grid-cols-2 gap-1 rounded-[16px] p-2 ${editable ? 'animate-[wiggle_0.22s_ease-in-out_infinite]' : ''}`}
        style={{ background: group.color }}
      >
        {group.apps.slice(0, 4).map((app) => (
          <img key={app.id} src={app.iconUrl} className="h-full w-full rounded-md object-cover" alt="" />
        ))}
      </span>
      <span className="w-[72px] truncate text-[11px] font-medium text-white">{group.name}</span>
    </button>
  )
}
