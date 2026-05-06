import { useNavigate } from '@tanstack/react-router'
import { Camera, FlipHorizontal2, Grid3X3, Image, RotateCcw, Sparkles } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { usePhoneStore } from '../../../store/phoneStore'
import { fetchNui } from '../../../utils/fetch'
import { cameraActions } from '../actions'

const ratios = ['1:1', '4:3', '3:4', '16:9', '9:16'] as const
const filters = ['Normal', 'Warm', 'Mono', 'Vivid'] as const

export function CameraPage() {
  const navigate = useNavigate()
  const { addPhoto } = usePhoneStore()
  const [front, setFront] = useState(false)
  const [ratio, setRatio] = useState<(typeof ratios)[number]>('16:9')
  const [filter, setFilter] = useState<(typeof filters)[number]>('Normal')
  const [gridVisible, setGridVisible] = useState(true)
  const [flash, setFlash] = useState(false)

  const switchCamera = () => {
    setFront((value) => {
      cameraActions.switchCamera(!value)
      return !value
    })
  }

  const capture = async () => {
    cameraActions.capture({ ratio, front, filter })
    const response = await fetchNui<{ url?: string }>(
      'screenshot-basic',
      { ratio, front, filter },
      {
        url: 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=700&auto=format&fit=crop',
      },
    )
    addPhoto(response.url ?? 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=700&auto=format&fit=crop')
    setFlash(true)
    window.setTimeout(() => setFlash(false), 170)
  }

  return (
    <div
      className={`fixed inset-0 cursor-crosshair overflow-hidden bg-transparent text-white ${filter === 'Warm' ? 'camera-warm' : ''} ${filter === 'Mono' ? 'camera-mono' : ''} ${filter === 'Vivid' ? 'camera-vivid' : ''}`}
      onContextMenu={(event) => {
        event.preventDefault()
        switchCamera()
      }}
    >
      <div className="pointer-events-none absolute inset-0 bg-black/10" />
      {gridVisible && (
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.10)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.10)_1px,transparent_1px)] bg-[size:33.333%_33.333%]" />
      )}
      <RatioOverlay ratio={ratio} />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/35 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/45 to-transparent" />

      <div className="z-10 absolute left-4 top-4 rounded bg-white/30 px-2 py-1 text-xs font-extrabold tracking-wide shadow backdrop-blur">
        BACKSPACE
      </div>

      <div className="absolute left-1/2 top-4 flex -translate-x-1/2 items-center gap-2">
        <span
          className={`rounded px-2 py-1 text-xs font-bold ${front ? 'bg-yellow-500/100' : 'bg-white/20'} backdrop-blur`}
        >
          {front ? 'Selfie' : 'Back'}
        </span>
        <span className="flex items-center gap-1 rounded bg-white/20 px-2 py-1 text-xs font-bold backdrop-blur">
          <Grid3X3 size={13} />
          {ratio}
        </span>
        <span className="rounded bg-yellow-500/75 px-2 py-1 text-xs font-bold backdrop-blur">
          {front ? 'Front' : 'Rear'}
        </span>
      </div>

      <div className="absolute right-4 top-4 rounded bg-white/20 px-2 py-1 text-xs font-bold backdrop-blur">1.0x</div>

      <div className="absolute bottom-32 left-1/2 flex -translate-x-1/2 items-center gap-2">
        {ratios.map((item) => (
          <button
            key={item}
            onClick={() => setRatio(item)}
            className={`rounded px-2 py-1 text-xs font-bold backdrop-blur ${ratio === item ? 'bg-white text-black' : 'bg-black/40 text-white/100'}`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="absolute bottom-12 left-1/2 flex -translate-x-1/2 items-end gap-6">
        <CameraKey
          label="TAB"
          sub="gallery"
          icon={<Image size={16} />}
          onClick={() => void navigate({ to: '/photos' })}
        />
        <CameraKey
          label="G"
          sub={gridVisible ? 'grid on' : 'grid off'}
          icon={<Grid3X3 size={15} />}
          onClick={() => setGridVisible((value) => !value)}
        />
        <button
          onClick={capture}
          className="grid h-[62px] w-[62px] place-items-center rounded-full border-2 border-white bg-white/10 text-white shadow-[0_0_22px_rgba(255,255,255,0.24)] backdrop-blur transition active:scale-95"
        >
          <span className="grid h-[50px] w-[50px] place-items-center rounded-full bg-white text-black">
            <Camera size={24} />
          </span>
        </button>
        <CameraKey
          label="H"
          sub="filter"
          icon={<Sparkles size={15} />}
          onClick={() => setFilter(filters[(filters.indexOf(filter) + 1) % filters.length])}
        />
        <CameraKey label="F" sub="flip" icon={<FlipHorizontal2 size={15} />} onClick={switchCamera} />
      </div>

      <button
        onClick={() => history.back()}
        className="z-10 absolute bottom-7 right-7 grid h-11 w-11 place-items-center rounded-xl bg-black/40 text-white backdrop-blur"
        aria-label="Exit camera"
      >
        <RotateCcw size={19} />
      </button>

      <AnimatePresence>
        {flash && (
          <motion.div
            className="pointer-events-none absolute inset-0 bg-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.82 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function RatioOverlay({ ratio }: { ratio: (typeof ratios)[number] }) {
  if (ratio === '16:9') return null

  if (ratio === '9:16') {
    return (
      <>
        <div className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-[max(0px,calc((100vw-(100vh*9/16))/2))] bg-black" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-[max(0px,calc((100vw-(100vh*9/16))/2))] bg-black" />
      </>
    )
  }

  if (ratio === '1:1') {
    return (
      <>
        <div className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-[max(0px,calc((100vw-100vh)/2))] bg-black" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-[max(0px,calc((100vw-100vh)/2))] bg-black" />
      </>
    )
  }

  if (ratio === '4:3') {
    return (
      <>
        <div className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-[max(0px,calc((100vw-(100vh*4/3))/2))] bg-black" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-[max(0px,calc((100vw-(100vh*4/3))/2))] bg-black" />
      </>
    )
  }

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-[max(0px,calc((100vh-(100vw*4/3))/2))] bg-black" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[max(0px,calc((100vh-(100vw*4/3))/2))] bg-black" />
    </>
  )
}

function CameraKey({
  label,
  sub,
  icon,
  onClick,
}: {
  label: string
  sub: string
  icon?: React.ReactNode
  onClick?: () => void
}) {
  return (
    <button onClick={onClick} className="flex min-w-10 flex-col items-center gap-1 text-white/100">
      <span className="grid h-7 min-w-8 place-items-center rounded bg-white/20 px-2 text-[11px] font-extrabold backdrop-blur">
        {icon ?? label}
      </span>
      <span className="text-[9px] font-semibold text-white/45">{sub}</span>
    </button>
  )
}
