import { Home, UserRound, UsersRound } from 'lucide-react'

type InstagramView = 'feed' | 'requests' | 'profile'

type InstagramTabBarProps = {
  view: InstagramView
  requestCount: number
  onChange: (view: InstagramView) => void
}

export function InstagramTabBar({ view, requestCount, onChange }: InstagramTabBarProps) {
  return (
    <div className="sticky bottom-0 z-30 border-t border-zinc-100 bg-white/90 px-6 pb-4 pt-2 backdrop-blur-xl">
      <div className="grid grid-cols-3 rounded-full bg-zinc-100 p-1 text-sm font-bold">
        <button
          onClick={() => onChange('feed')}
          className={`grid h-10 place-items-center rounded-full ${view === 'feed' ? 'bg-white shadow-sm' : 'text-zinc-500'}`}
          aria-label="Feed"
        >
          <Home size={20} fill={view === 'feed' ? 'currentColor' : 'none'} />
        </button>
        <button
          onClick={() => onChange('requests')}
          className={`relative grid h-10 place-items-center rounded-full ${view === 'requests' ? 'bg-white shadow-sm' : 'text-zinc-500'}`}
          aria-label="Follow requests"
        >
          <UsersRound size={20} />
          {requestCount > 0 && (
            <span className="absolute right-7 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[10px] text-white">
              {requestCount}
            </span>
          )}
        </button>
        <button
          onClick={() => onChange('profile')}
          className={`grid h-10 place-items-center rounded-full ${view === 'profile' ? 'bg-white shadow-sm' : 'text-zinc-500'}`}
          aria-label="Profile"
        >
          <UserRound size={20} fill={view === 'profile' ? 'currentColor' : 'none'} />
        </button>
      </div>
    </div>
  )
}
