import { Divide, Equal, Minus, Plus, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useMemo, useState } from 'react'
import { calculatorActions } from '../actions'

type Operator = '+' | '-' | 'x' | '÷'

const operatorSymbols: Record<Operator, string> = {
  '+': '+',
  '-': '-',
  x: '*',
  '÷': '/',
}

export function CalculatorPage() {
  const [display, setDisplay] = useState('0')
  const [stored, setStored] = useState<number | undefined>()
  const [operator, setOperator] = useState<Operator | undefined>()
  const [waitingForNext, setWaitingForNext] = useState(false)
  const expression = useMemo(
    () => (stored !== undefined && operator ? `${formatNumber(stored)} ${operator} ${display}` : display),
    [display, operator, stored],
  )

  const inputDigit = (digit: string) => {
    calculatorActions.press(digit)
    setDisplay((current) => {
      if (waitingForNext) {
        setWaitingForNext(false)
        return digit
      }

      return current === '0' ? digit : `${current}${digit}`
    })
  }

  const inputDecimal = () => {
    calculatorActions.press('.')
    setDisplay((current) => {
      if (waitingForNext) {
        setWaitingForNext(false)
        return '0.'
      }

      return current.includes('.') ? current : `${current}.`
    })
  }

  const clear = () => {
    calculatorActions.clear()
    setDisplay('0')
    setStored(undefined)
    setOperator(undefined)
    setWaitingForNext(false)
  }

  const applyOperator = (nextOperator: Operator) => {
    calculatorActions.press(nextOperator)
    const value = Number(display)

    if (stored === undefined) {
      setStored(value)
    } else if (operator) {
      const result = calculate(stored, value, operator)
      setStored(result)
      setDisplay(formatNumber(result))
    }

    setOperator(nextOperator)
    setWaitingForNext(true)
  }

  const resolve = () => {
    if (stored === undefined || !operator) return

    const result = calculate(stored, Number(display), operator)
    const formatted = formatNumber(result)
    calculatorActions.calculate(`${stored} ${operatorSymbols[operator]} ${display}`, formatted)
    setDisplay(formatted)
    setStored(undefined)
    setOperator(undefined)
    setWaitingForNext(true)
  }

  const toggleSign = () => {
    calculatorActions.press('+/-')
    setDisplay((current) => formatNumber(Number(current) * -1))
  }

  const percent = () => {
    calculatorActions.press('%')
    setDisplay((current) => formatNumber(Number(current) / 100))
  }

  return (
    <div className="flex h-full flex-col bg-[#f7f7f7] px-5 pb-8 pt-5 text-zinc-950">
      <div className="flex flex-1 flex-col justify-end">
        <div className="mb-7 text-right">
          <p className="min-h-6 truncate text-sm font-medium text-zinc-300">{expression}</p>
          <p className="mt-1 truncate text-[39px] font-bold leading-none tracking-normal">{display}</p>
        </div>
        <div className="grid grid-cols-4 gap-3">
          <CalcButton muted label="C" onClick={clear} />
          <CalcButton muted label="+/-" onClick={toggleSign} />
          <CalcButton muted label="%" onClick={percent} />
          <CalcButton
            accent
            label={<Divide size={18} />}
            active={operator === '÷'}
            onClick={() => applyOperator('÷')}
          />
          {[7, 8, 9].map((digit) => (
            <CalcButton key={digit} label={String(digit)} onClick={() => inputDigit(String(digit))} />
          ))}
          <CalcButton accent label={<X size={18} />} active={operator === 'x'} onClick={() => applyOperator('x')} />
          {[4, 5, 6].map((digit) => (
            <CalcButton key={digit} label={String(digit)} onClick={() => inputDigit(String(digit))} />
          ))}
          <CalcButton accent label={<Minus size={18} />} active={operator === '-'} onClick={() => applyOperator('-')} />
          {[1, 2, 3].map((digit) => (
            <CalcButton key={digit} label={String(digit)} onClick={() => inputDigit(String(digit))} />
          ))}
          <CalcButton accent label={<Plus size={18} />} active={operator === '+'} onClick={() => applyOperator('+')} />
          <CalcButton label="0" className="col-span-2" onClick={() => inputDigit('0')} />
          <CalcButton label="." onClick={inputDecimal} />
          <CalcButton accent label={<Equal size={18} />} onClick={resolve} />
        </div>
      </div>
    </div>
  )
}

function CalcButton({
  label,
  muted = false,
  accent = false,
  active = false,
  className = '',
  onClick,
}: {
  label: ReactNode
  muted?: boolean
  accent?: boolean
  active?: boolean
  className?: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`grid h-12 place-items-center rounded-lg text-[15px] font-bold transition active:scale-95 ${
        accent
          ? active
            ? 'bg-white text-[#ff9f0a] shadow'
            : 'bg-[#ff9f0a] text-white'
          : muted
            ? 'bg-[#ebebed] text-zinc-700'
            : 'bg-[#f0f0f1] text-zinc-950'
      } ${className}`}
    >
      {label}
    </button>
  )
}

function calculate(left: number, right: number, operator: Operator) {
  if (operator === '+') return left + right
  if (operator === '-') return left - right
  if (operator === 'x') return left * right
  return right === 0 ? 0 : left / right
}

function formatNumber(value: number) {
  if (!Number.isFinite(value)) return '0'
  return Number.parseFloat(value.toFixed(8)).toLocaleString('en-US', { maximumFractionDigits: 8 })
}
