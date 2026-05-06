import { Link } from '@tanstack/react-router'
import { ArrowDownLeft, ArrowUpRight, ChevronLeft, CreditCard, Landmark, Wallet } from 'lucide-react'
import { useMemo, useState } from 'react'
import { z } from 'zod'
import { CustomSelect, Field, Header, Pane, PrimaryButton, SegmentedControl } from '../../../components/ui'
import { usePhoneStore } from '../../../store/phoneStore'

const transferSchema = z.object({
  recipient: z.string().min(1),
  amount: z.coerce.number().positive().max(1000000),
})

export function BankPage() {
  const { bank } = usePhoneStore()
  const formatted = useMemo(() => new Intl.NumberFormat('en-US').format(bank.balance), [bank.balance])

  return (
    <div className="h-full overflow-y-auto bg-[#e9f5f1] pb-8 pt-2 text-[#13261f]">
      <Header title="Bank" />
      <div className="space-y-4 px-4">
        <Pane className="relative overflow-hidden !bg-[#11251e] p-5 !text-white">
          <div className="absolute right-0 top-0 h-32 w-32 rounded-bl-[90px] bg-[#b7f36a]" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10">
                <Wallet size={21} />
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">Active</span>
            </div>
            <p className="mt-8 text-sm text-white/60">Total Balance</p>
            <p className="mt-1 text-[38px] font-extrabold">${formatted}</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Link to="/bank/transfer">
                <PrimaryButton className="flex w-full items-center justify-center gap-2 bg-[#b7f36a] text-[#13261f] shadow-none">
                  <ArrowUpRight size={17} />
                  Send
                </PrimaryButton>
              </Link>
              <button className="flex h-11 items-center justify-center gap-2 rounded-full bg-white/10 text-sm font-semibold text-white">
                <ArrowDownLeft size={17} />
                Request
              </button>
            </div>
          </div>
        </Pane>
        <div className="grid grid-cols-2 gap-3">
          <Pane className="!bg-white !text-[#13261f]">
            <CreditCard size={20} className="text-[#13261f]" />
            <p className="mt-3 text-sm text-zinc-500">Card</p>
            <p className="font-bold">•••• 4821</p>
          </Pane>
          <Pane className="!bg-white !text-[#13261f]">
            <Landmark size={20} className="text-[#13261f]" />
            <p className="mt-3 text-sm text-zinc-500">Savings</p>
            <p className="font-bold">$24,500</p>
          </Pane>
        </div>
        <div>
          <h2 className="mb-3 px-1 text-lg font-bold">Transactions</h2>
          <div className="space-y-2">
            {bank.transactions.map((tx) => (
              <Pane key={tx.id} className="flex items-center justify-between !bg-white !text-[#13261f]">
                <div>
                  <p className="font-semibold">{tx.recipient}</p>
                  <p className="text-xs text-zinc-400">
                    {tx.date} {tx.time}
                  </p>
                </div>
                <b className={tx.amount < 0 ? 'text-red-500' : 'text-emerald-600'}>
                  {tx.amount < 0 ? '-' : '+'}${Math.abs(tx.amount)}
                </b>
              </Pane>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function BankTransferPage() {
  const { contacts, transfer } = usePhoneStore()
  const [tab, setTab] = useState<'contacts' | 'server'>('contacts')
  const [recipient, setRecipient] = useState(contacts[0]?.name ?? '')
  const [amount, setAmount] = useState('')

  const submit = () => {
    const target = tab === 'contacts' ? recipient : `Server ID ${recipient}`
    const result = transferSchema.safeParse({ recipient: target, amount })
    if (!result.success) return
    transfer(result.data.recipient, result.data.amount)
    setAmount('')
  }

  return (
    <div className="h-full bg-zinc-50 pt-2">
      <div className="flex items-center gap-3 px-4 pb-4">
        <Link to="/bank" aria-label="Back to bank">
          <ChevronLeft size={24} />
        </Link>
        <h1 className="text-[28px] font-bold">Transfer</h1>
      </div>
      <div className="space-y-4 px-4">
        <Pane className="space-y-4">
          <SegmentedControl
            value={tab}
            onChange={setTab}
            options={[
              { label: 'Contacts', value: 'contacts' },
              { label: 'Server ID', value: 'server' },
            ]}
          />
          {tab === 'contacts' ? (
            <CustomSelect
              value={recipient}
              onChange={setRecipient}
              options={contacts.map((contact) => ({
                label: `${contact.name} #${contact.gameNumber}`,
                value: contact.name,
              }))}
            />
          ) : (
            <Field
              placeholder="FiveM Server ID"
              value={recipient}
              onChange={(event) => setRecipient(event.target.value)}
            />
          )}
          <Field placeholder="Amount" value={amount} onChange={(event) => setAmount(event.target.value)} />
          <PrimaryButton onClick={submit} className="w-full bg-blue-600">
            Transfer
          </PrimaryButton>
        </Pane>
      </div>
    </div>
  )
}
