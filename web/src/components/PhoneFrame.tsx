import { Link, Outlet, useRouterState } from '@tanstack/react-router'
import { BatteryFull, Phone, Signal, Wallet, Wifi } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { getRouteBackground } from '../consts/appBackgrounds'
import { usePhoneStore } from '../store/phoneStore'
import type { NotificationApp, PhoneNotification } from '../types/phone'

export function PhoneFrame() {
  const location = useRouterState({ select: (state) => state.location.pathname })
  const { visible, settings, notifications, clearNotificationsByApp } = usePhoneStore()
  const [locked, setLocked] = useState(true)
  const activeBackground = getRouteBackground(location, settings.wallpaper)
  const time = useMemo(() => new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), [])
  const date = useMemo(
    () => new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
    [],
  )

  useEffect(() => {
    if (locked) return

    const appByPath: Record<string, NotificationApp> = {
      '/bank': 'bank',
      '/bank/transfer': 'bank',
      '/messages': 'message',
      '/call': 'call',
    }
    const app = appByPath[location]
    if (app) clearNotificationsByApp(app)
  }, [clearNotificationsByApp, location, locked])

  if (!visible) return null

  if (!locked && location === '/camera') {
    return (
      <main className="fixed inset-0 overflow-hidden bg-transparent">
        <Outlet />
      </main>
    )
  }

  const framePosition = import.meta.env.DEV
    ? 'grid place-items-center'
    : 'flex items-end justify-end px-[34px] py-[30px]'

  return (
    <main className={`fixed inset-0 overflow-hidden bg-transparent text-zinc-950 ${framePosition}`}>
      <div
        className="pv:h-[844px] pv:w-[390px] relative overflow-hidden rounded-[54px] border-[10px] border-black bg-black shadow-2xl"
        style={{
          transform: `scale(${settings.scale})`,
          transformOrigin: 'center',
        }}
      >
        <div className="absolute left-1/2 top-2 z-50 h-[30px] w-[118px] -translate-x-1/2 rounded-b-[18px] rounded-t-[22px] bg-black" />
        <section
          className="phone-screen relative h-full overflow-hidden rounded-[42px] bg-zinc-100"
          style={{ background: activeBackground }}
        >
          <div
            className="absolute inset-0 opacity-95"
            style={{ background: locked ? settings.wallpaper : activeBackground }}
          />
          <div className="absolute inset-x-0 top-0 z-40 flex h-11 items-center justify-between px-8 pt-2 text-[13px] font-semibold text-white mix-blend-difference">
            <span>{time}</span>
            <span className="flex items-center gap-1">
              <Signal size={15} />
              <Wifi size={15} />
              <BatteryFull size={18} />
            </span>
          </div>
          {locked ? (
            <LockScreen time={time} date={date} notifications={notifications} onUnlock={() => setLocked(false)} />
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={location}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                className="absolute inset-0 z-10 pt-11"
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          )}
          {!locked && location !== '/' && (
            <Link
              to="/"
              aria-label="Home"
              className="absolute bottom-2 left-1/2 z-40 h-1.5 w-[132px] -translate-x-1/2 rounded-full bg-white mix-blend-difference"
            />
          )}
        </section>
      </div>
    </main>
  )
}

function LockScreen({
  time,
  date,
  notifications,
  onUnlock,
}: {
  time: string
  date: string
  notifications: PhoneNotification[]
  onUnlock: () => void
}) {
  const iconByKind = {
    call: <Phone size={16} />,
    bank: <Wallet size={16} />,
    message: <Signal size={16} />,
  }

  return (
    <button onClick={onUnlock} className="absolute inset-0 z-30 flex flex-col px-5 pb-8 pt-20 text-white">
      <div className="text-center drop-shadow">
        <p className="text-[17px] font-semibold">{date}</p>
        <p className="text-[74px] font-bold leading-none tracking-[-0.03em]">{time}</p>
      </div>
      <div className="mt-auto max-h-[310px] space-y-2 overflow-y-auto">
        {notifications.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3 rounded-[22px] bg-white/20 p-3 text-left backdrop-blur-2xl"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/30">{iconByKind[item.app]}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{item.title}</span>
              <span className="block truncate text-xs text-white/75">{item.body}</span>
            </span>
            <span className="text-xs text-white/70">{item.createdAt}</span>
          </div>
        ))}
      </div>
      <span className="mt-5 text-center text-xs font-semibold text-white/100">Tap to unlock</span>
    </button>
  )
}
