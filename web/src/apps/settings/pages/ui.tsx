import {
  Bell,
  Bluetooth,
  ChevronRight,
  Contact,
  Folder,
  Hand,
  Image,
  MapPin,
  Shield,
  SlidersHorizontal,
  UserRound,
} from 'lucide-react'
import { useState } from 'react'
import { CustomRange, CustomSelect, Header, Pane, Toggle } from '../../../components/ui'
import { ringtones, wallpapers } from '../../../consts/mockData'
import { usePhoneStore } from '../../../store/phoneStore'

export function SettingsPage() {
  const { profile, settings, updateSettings } = usePhoneStore()
  const [location, setLocation] = useState(true)
  const [bluetooth, setBluetooth] = useState(true)

  const rows = [
    {
      icon: <MapPin size={17} />,
      title: 'Location Services',
      subtitle: location ? 'While Using' : 'Off',
      action: <Toggle checked={location} onChange={setLocation} />,
    },
    { icon: <Hand size={17} />, title: 'Tracking', subtitle: 'Requests from apps', action: <ChevronRight size={18} /> },
    { icon: <Contact size={17} />, title: 'Contacts', subtitle: '2 full access', action: <ChevronRight size={18} /> },
    { icon: <Folder size={17} />, title: 'Files & Folders', subtitle: '15 apps', action: <ChevronRight size={18} /> },
  ]

  return (
    <div className="h-full overflow-y-auto bg-[#f2f2f7] pb-8 pt-2">
      <Header title="Settings" />
      <div className="space-y-5 px-4">
        <Pane className="bg-white p-6 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-blue-500 text-white">
            <Shield size={28} />
          </div>
          <h2 className="mt-4 text-xl font-bold">Privacy & Security</h2>
          <p className="mt-2 text-sm leading-5 text-zinc-600">
            Control which apps can access your data, location, camera, microphone, and phone safety protections.
          </p>
        </Pane>
        <Pane className="divide-y divide-zinc-100 p-0">
          {rows.map((row) => (
            <div key={row.title} className="flex items-center gap-3 px-4 py-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-blue-500 text-white">
                {row.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold">{row.title}</span>
                <span className="block text-xs text-zinc-400">{row.subtitle}</span>
              </span>
              <span className="text-zinc-400">{row.action}</span>
            </div>
          ))}
        </Pane>
        <Pane className="divide-y divide-zinc-100 p-0 !z-10">
          <div className="flex items-center gap-3 px-4 py-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-green-500 text-white">
              <Bluetooth size={17} />
            </span>
            <span className="flex-1 text-[15px] font-semibold">Bluetooth</span>
            <Toggle checked={bluetooth} onChange={setBluetooth} />
          </div>
          <div className="flex items-center gap-3 px-4 py-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-red-500 text-white">
              <Bell size={17} />
            </span>
            <span className="min-w-0 flex-1 text-[15px] font-semibold">Ringtone</span>
            <div className="w-[145px] shrink-0">
              <CustomSelect
                value={settings.ringtone}
                onChange={(ringtone) => updateSettings({ ringtone })}
                options={ringtones.map((ringtone) => ({ label: ringtone, value: ringtone }))}
              />
            </div>
          </div>
        </Pane>
        <Pane className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-zinc-900 text-white">
              <UserRound size={19} />
            </span>
            <div>
              <p className="font-semibold">{profile.name}</p>
              <p className="text-sm text-zinc-500">{profile.number}</p>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm font-semibold">
                <SlidersHorizontal size={16} />
                Phone UI Scale
              </label>
              <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-bold text-zinc-500">
                {Math.round(settings.scale * 100)}%
              </span>
            </div>
            <CustomRange
              min={0.7}
              max={1.25}
              step={0.01}
              value={settings.scale}
              onChange={(scale) => updateSettings({ scale })}
            />
          </div>
        </Pane>
        <Pane className="space-y-3">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Image size={16} />
            Wallpaper
          </p>
          <div className="grid grid-cols-3 gap-2">
            {wallpapers.map((wallpaper) => (
              <button
                key={wallpaper}
                onClick={() => updateSettings({ wallpaper })}
                className="h-16 rounded-2xl border border-white shadow"
                style={{ background: wallpaper }}
              />
            ))}
          </div>
          <input
            placeholder="Custom URL or CSS background"
            value={settings.wallpaper}
            onChange={(event) => updateSettings({ wallpaper: event.target.value })}
            className="h-11 w-full rounded-2xl bg-zinc-100 px-4 text-sm outline-none"
          />
        </Pane>
      </div>
    </div>
  )
}
