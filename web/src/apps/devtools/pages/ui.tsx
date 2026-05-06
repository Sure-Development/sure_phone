import { Braces, DatabaseZap, RotateCcw, Send, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ConfirmDialog, CustomSelect, Field, Header, PrimaryButton } from '../../../components/ui'
import { devtoolsActions } from '../actions'

type Mode = 'message' | 'callback'

const messageEvents = [
  {
    id: 'visibility-open',
    label: 'Visibility: open',
    value: 'phone:visibility',
    payload: { visible: true },
  },
  {
    id: 'visibility-close',
    label: 'Visibility: close',
    value: 'phone:visibility',
    payload: { visible: false },
  },
  {
    id: 'profile',
    label: 'Profile',
    value: 'phone:profile',
    payload: { name: 'Alex Rivera', number: '555-0198' },
  },
  {
    id: 'bank-transaction',
    label: 'Bank transaction',
    value: 'phone:bank:transaction',
    payload: {
      id: `tx-${Date.now()}`,
      date: '2026-05-06',
      time: '14:22',
      recipient: 'Maya Chen',
      amount: 900,
      balance: 129350,
      notify: true,
    },
  },
  {
    id: 'bank-notification',
    label: 'Bank notification',
    value: 'phone:notification',
    payload: { app: 'bank', title: 'Sure Bank', body: 'Maya Chen transferred $900', createdAt: 'now' },
  },
  {
    id: 'message-notification',
    label: 'Message notification',
    value: 'phone:notification',
    payload: { app: 'message', title: 'Maya Chen', body: 'Where are you?', createdAt: 'now' },
  },
  {
    id: 'call-notification',
    label: 'Call notification',
    value: 'phone:notification',
    payload: { app: 'call', title: 'Noah Brooks', body: 'Missed video call', createdAt: 'now' },
  },
]

const callbackEvents = [
  {
    id: 'send-message',
    label: 'Send message',
    value: 'phone:messages:send',
    payload: { contactId: 'maya', sender: 'me', body: 'Test message from Dev Tool', kind: 'text' },
  },
  {
    id: 'delete-message',
    label: 'Delete message',
    value: 'phone:messages:delete',
    payload: { messageId: 'msg-1' },
  },
  {
    id: 'bank-transfer',
    label: 'Bank transfer',
    value: 'phone:bank:transfer',
    payload: { recipient: 'Maya Chen', amount: 2500 },
  },
  {
    id: 'start-call',
    label: 'Start call',
    value: 'phone:call:start',
    payload: { number: '555-0198', video: false },
  },
  {
    id: 'instagram-like',
    label: 'Instagram like',
    value: 'phone:instagram:likePost',
    payload: { postId: 'ig-1', liked: true },
  },
  {
    id: 'x-like',
    label: 'X like',
    value: 'phone:x:likePost',
    payload: { postId: 'tw-1', liked: true },
  },
  {
    id: 'calculator-calculate',
    label: 'Calculator calculate',
    value: 'phone:calculator:calculate',
    payload: { expression: '2 + 2', result: '4' },
  },
]

export function DevtoolsPage() {
  const [mode, setMode] = useState<Mode>('message')
  const presets = mode === 'message' ? messageEvents : callbackEvents
  const [presetId, setPresetId] = useState(presets[0].id)
  const [eventName, setEventName] = useState(presets[0].value)
  const selectedPreset = useMemo(
    () => presets.find((preset) => preset.id === presetId) ?? presets[0],
    [presetId, presets],
  )
  const [payload, setPayload] = useState(JSON.stringify(selectedPreset.payload, null, 2))
  const [result, setResult] = useState('Ready')
  const [clearOpen, setClearOpen] = useState(false)

  const switchMode = (nextMode: Mode) => {
    const nextPreset = nextMode === 'message' ? messageEvents[0] : callbackEvents[0]
    setMode(nextMode)
    setPresetId(nextPreset.id)
    setEventName(nextPreset.value)
    setPayload(JSON.stringify(nextPreset.payload, null, 2))
    setResult('Ready')
  }

  const selectPreset = (value: string) => {
    const preset = presets.find((item) => item.id === value) ?? presets[0]
    setPresetId(preset.id)
    setEventName(preset.value)
    setPayload(JSON.stringify(preset.payload, null, 2))
  }

  const trigger = async () => {
    try {
      const parsed = payload.trim() ? JSON.parse(payload) : {}

      if (mode === 'message') {
        devtoolsActions.sendMessage(eventName, parsed)
        setResult(`Dispatched SendNUIMessage-style event: ${eventName}`)
        return
      }

      const response = await devtoolsActions.callback(eventName, parsed)
      setResult(JSON.stringify(response, null, 2))
    } catch (error) {
      setResult(error instanceof Error ? error.message : 'Invalid payload')
    }
  }

  const clearLocalStorage = () => {
    localStorage.clear()
    setClearOpen(false)
    window.location.reload()
  }

  return (
    <div className="h-full overflow-y-auto bg-[#0b0f17] pb-8 pt-2 text-white">
      <Header
        title="Dev"
        inverted
        action={
          <button
            onClick={() => setClearOpen(true)}
            className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/10 text-red-300 backdrop-blur transition active:scale-95"
            aria-label="Clear localStorage"
          >
            <Trash2 size={18} />
          </button>
        }
      />
      <div className="space-y-3 px-4">
        <section className="rounded-[26px] border border-white/10 bg-white/5 p-3 text-white backdrop-blur-xl">
          <div className="mb-3 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white text-zinc-950">
              <DatabaseZap size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold leading-5">Event Console</p>
              <p className="truncate text-xs text-white/45">Lua messages and NUI callbacks</p>
            </div>
          </div>
          <div className="grid grid-cols-2 rounded-full bg-black/35 p-1 text-xs font-bold">
            <button
              onClick={() => switchMode('message')}
              className={`h-9 rounded-full transition ${mode === 'message' ? 'bg-white text-zinc-950' : 'text-white/45'}`}
            >
              Lua To NUI
            </button>
            <button
              onClick={() => switchMode('callback')}
              className={`h-9 rounded-full transition ${mode === 'callback' ? 'bg-white text-zinc-950' : 'text-white/45'}`}
            >
              Callback
            </button>
          </div>
        </section>

        <section className="space-y-3 rounded-[26px] border border-white/10 bg-white/5 p-3 text-white backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/45">Preset</p>
            <span className="rounded-full bg-white/10 px-2 py-1 text-[10px] font-bold text-white/45">{mode}</span>
          </div>
          <CustomSelect
            value={presetId}
            onChange={selectPreset}
            options={presets.map((preset) => ({ label: preset.label, value: preset.id }))}
          />
          <div className="rounded-2xl bg-black/35 p-2">
            <p className="mb-1 px-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white/35">Event</p>
            <Field value={eventName} onChange={(event) => setEventName(event.target.value)} placeholder="Event name" />
          </div>
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#06080d]">
            <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2 text-xs font-bold text-white/45">
              <Braces size={14} />
              Payload
            </div>
            <textarea
              value={payload}
              onChange={(event) => setPayload(event.target.value)}
              className="min-h-[216px] w-full resize-none bg-transparent p-3 font-mono text-[11px] leading-5 text-emerald-200 outline-none"
              spellCheck={false}
            />
          </div>
          <PrimaryButton
            onClick={trigger}
            className="flex w-full items-center justify-center gap-2 bg-white text-zinc-950 shadow-none"
          >
            <Send size={16} />
            Trigger Event
          </PrimaryButton>
        </section>

        <section className="space-y-3 rounded-[26px] border border-white/10 bg-white/5 p-3 text-white backdrop-blur-xl">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-white/45">
            <RotateCcw size={16} />
            Result
          </div>
          <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded-2xl bg-black/35 p-3 text-[11px] leading-5 text-white/70">
            {result}
          </pre>
        </section>
      </div>
      <ConfirmDialog
        open={clearOpen}
        title="Clear local data"
        message="Clear all browser localStorage data for this NUI? This resets app groups, local notifications, and other local-only state."
        onCancel={() => setClearOpen(false)}
        onConfirm={clearLocalStorage}
      />
    </div>
  )
}
