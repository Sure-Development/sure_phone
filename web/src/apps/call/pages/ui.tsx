import { Phone, Video } from 'lucide-react'
import { useEffect, useState } from 'react'
import { usePhoneStore } from '../../../store/phoneStore'
import { fetchNui } from '../../../utils/fetch'

const keys = ['1', '2 ABC', '3 DEF', '4 GHI', '5 JKL', '6 MNO', '7 PQRS', '8 TUV', '9 WXYZ', '*', '0 +', '#']

export function CallPage() {
  const { callIntent } = usePhoneStore()
  const [number, setNumber] = useState('')
  const activeNumber = number || callIntent?.number || ''

  useEffect(() => {
    if (!callIntent) return
    void fetchNui('phone:startCall', { number: callIntent.number, video: callIntent.video }, { ok: true })
  }, [callIntent])

  const start = (video: boolean) => {
    void fetchNui('phone:startCall', { number: activeNumber, video }, { ok: true })
  }

  return (
    <div className="flex h-full flex-col bg-black px-8 pb-10 pt-16 text-white">
      <div className="mb-8 h-12 text-center text-[34px] font-light tracking-wide">{activeNumber || 'Enter Number'}</div>
      <div className="grid grid-cols-3 gap-4">
        {keys.map((key) => (
          <button
            key={key}
            onClick={() => setNumber((value) => (value || callIntent?.number || '') + key[0])}
            className="grid h-[72px] place-items-center rounded-full bg-zinc-800 text-[28px] active:bg-zinc-700"
          >
            <span>{key.split(' ')[0]}</span>
          </button>
        ))}
      </div>
      <div className="mt-auto flex justify-center gap-7">
        <button onClick={() => start(false)} className="grid h-16 w-16 place-items-center rounded-full bg-green-500">
          <Phone size={28} />
        </button>
        <button onClick={() => start(true)} className="grid h-16 w-16 place-items-center rounded-full bg-sky-500">
          <Video size={28} />
        </button>
      </div>
    </div>
  )
}
