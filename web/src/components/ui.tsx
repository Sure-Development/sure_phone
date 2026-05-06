import { Check, ChevronDown, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import {
  type ButtonHTMLAttributes,
  type CSSProperties,
  type PropsWithChildren,
  type ReactNode,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

export function Header({ title, action, inverted = false }: { title: string; action?: ReactNode; inverted?: boolean }) {
  return (
    <div className="flex items-center justify-between px-5 pb-3 pt-2">
      <h1 className={`text-[28px] font-bold tracking-normal ${inverted ? 'text-white' : 'text-zinc-950'}`}>{title}</h1>
      {action}
    </div>
  )
}

export function IconButton({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`grid h-10 w-10 place-items-center rounded-full bg-zinc-100 text-zinc-900 transition active:scale-95 ${className}`}
      {...props}
    />
  )
}

export function PrimaryButton({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`h-11 rounded-full bg-zinc-950 px-5 text-sm font-semibold text-white shadow-lg shadow-black/15 transition active:scale-95 ${className}`}
      {...props}
    />
  )
}

export function Pane({ children, className = '' }: PropsWithChildren<{ className?: string }>) {
  return (
    <section
      className={`relative z-0 rounded-[28px] border border-white/70 bg-white/90 p-4 shadow-[0_18px_45px_rgba(15,23,42,0.08)] backdrop-blur-xl ${className}`}
    >
      {children}
    </section>
  )
}

export function Field(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className="h-11 w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-4 text-sm text-zinc-950 outline-none focus:border-sky-400"
      {...props}
    />
  )
}

export function Modal({
  open,
  title,
  children,
  onClose,
}: PropsWithChildren<{ open: boolean; title: string; onClose: () => void }>) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="absolute inset-0 z-50 grid place-items-end bg-black/35 p-3 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.section
            initial={{ y: 36, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 36, opacity: 0 }}
            className="w-full rounded-[32px] bg-white p-5 text-zinc-950 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">{title}</h2>
              <IconButton onClick={onClose} aria-label="Close modal">
                <X size={18} />
              </IconButton>
            </div>
            {children}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function ConfirmDialog({
  open,
  title = 'Confirm delete',
  message,
  onCancel,
  onConfirm,
}: {
  open: boolean
  title?: string
  message: string
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <p className="text-sm leading-5 text-zinc-500">{message}</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button onClick={onCancel} className="h-11 rounded-full bg-zinc-100 text-sm font-semibold text-zinc-900">
          Cancel
        </button>
        <button onClick={onConfirm} className="h-11 rounded-full bg-red-500 text-sm font-semibold text-white">
          Delete
        </button>
      </div>
    </Modal>
  )
}

export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { label: string; value: T }[]
  onChange: (value: T) => void
}) {
  return (
    <div
      className="grid rounded-full bg-zinc-100 p-1 text-sm font-semibold"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option, index) => (
        <button
          key={`${option.value}-${option.label}-${index}`}
          onClick={() => onChange(option.value)}
          className={`h-9 rounded-full transition ${value === option.value ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-500'}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export function CustomSelect<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { label: string; value: T }[]
  onChange: (value: T) => void
}) {
  const [open, setOpen] = useState(false)
  const selected = useMemo(() => options.find((option) => option.value === value) ?? options[0], [options, value])
  const { containerRef, floatingRef, placement, style } = useFloatingMenu(open)

  return (
    <div ref={containerRef} className={`relative ${open ? 'z-[220]' : 'z-0'}`}>
      <button
        onClick={() => setOpen((current) => !current)}
        className="flex h-11 w-full items-center justify-between gap-2 rounded-2xl bg-zinc-100 px-4 text-left text-sm font-semibold text-zinc-950"
      >
        <span className="min-w-0 truncate">{selected?.label}</span>
        <ChevronDown size={17} className="shrink-0" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={floatingRef}
            initial={{ opacity: 0, y: placement.vertical === 'top' ? 6 : -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: placement.vertical === 'top' ? 6 : -6 }}
            className="absolute z-[240] min-w-full overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl"
            style={style}
          >
            {options.map((option, index) => (
              <button
                key={`${option.value}-${option.label}-${index}`}
                onClick={() => {
                  onChange(option.value)
                  setOpen(false)
                }}
                className="flex h-11 w-full items-center justify-between px-4 text-sm text-zinc-950"
              >
                {option.label}
                {option.value === value && <Check size={16} />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function CustomRange({
  value,
  min,
  max,
  step,
  onChange,
}: {
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
}) {
  const progress = ((value - min) / (max - min)) * 100

  return (
    <div className="py-2">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="phone-range w-full"
        style={{ background: `linear-gradient(90deg, #0a84ff ${progress}%, #e5e7eb ${progress}%)` }}
      />
    </div>
  )
}

export function Toggle({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative h-8 w-[52px] rounded-full transition ${checked ? 'bg-[#34c759]' : 'bg-zinc-300'}`}
    >
      <span
        className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition ${checked ? 'left-[23px]' : 'left-1'}`}
      />
    </button>
  )
}

export function ActionMenu({
  label,
  items,
}: {
  label: ReactNode
  items: { label: string; icon?: ReactNode; onSelect: () => void }[]
}) {
  const [open, setOpen] = useState(false)
  const { containerRef, floatingRef, placement, style } = useFloatingMenu(open, { width: 170 })

  return (
    <div ref={containerRef} className="relative">
      <IconButton onClick={() => setOpen((value) => !value)} aria-label="Open actions">
        {label}
      </IconButton>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={floatingRef}
            initial={{ opacity: 0, y: placement.vertical === 'top' ? 8 : -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: placement.vertical === 'top' ? 8 : -8, scale: 0.98 }}
            className="absolute z-[240] min-w-[170px] overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
            style={style}
          >
            {items.map((item) => (
              <button
                key={item.label}
                onClick={() => {
                  item.onSelect()
                  setOpen(false)
                }}
                className="flex h-11 w-full items-center gap-3 px-4 text-sm font-semibold text-zinc-950"
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function useFloatingMenu(open: boolean, options: { width?: number } = {}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const floatingRef = useRef<HTMLDivElement>(null)
  const [placement, setPlacement] = useState({
    vertical: 'bottom' as 'bottom' | 'top',
    horizontal: 'left' as 'left' | 'right',
  })

  useLayoutEffect(() => {
    if (!open) return

    const frame = containerRef.current?.closest('.phone-screen')?.getBoundingClientRect()
    const trigger = containerRef.current?.getBoundingClientRect()
    const floating = floatingRef.current?.getBoundingClientRect()
    if (!frame || !trigger || !floating) return

    const gap = 8
    const width = Math.max(options.width ?? 0, floating.width)
    const bottomOverflow = trigger.bottom + gap + floating.height > frame.bottom
    const topFits = trigger.top - gap - floating.height >= frame.top
    const rightOverflow = trigger.left + width > frame.right
    const leftFits = trigger.right - width >= frame.left

    setPlacement({
      vertical: bottomOverflow && topFits ? 'top' : 'bottom',
      horizontal: rightOverflow && leftFits ? 'right' : 'left',
    })
  }, [open, options.width])

  const style: CSSProperties = {
    ...(placement.vertical === 'top' ? { bottom: 'calc(100% + 8px)' } : { top: 'calc(100% + 8px)' }),
    ...(placement.horizontal === 'right' ? { right: 0 } : { left: 0 }),
  }

  return { containerRef, floatingRef, placement, style }
}
