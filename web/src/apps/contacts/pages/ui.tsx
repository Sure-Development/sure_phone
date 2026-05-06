import { Link } from '@tanstack/react-router'
import { MessageCircle, Pencil, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { z } from 'zod'
import { ConfirmDialog, Field, Header, IconButton, Modal, Pane, PrimaryButton } from '../../../components/ui'
import { usePhoneStore } from '../../../store/phoneStore'
import type { Contact } from '../../../types/phone'

const contactSchema = z.object({
  name: z.string().min(1),
  gameNumber: z.string().min(1),
  imageUrl: z.string().url(),
})

export function ContactsPage() {
  const { contacts, upsertContact, deleteContact, openChat } = usePhoneStore()
  const [draft, setDraft] = useState({ name: '', gameNumber: '', imageUrl: '' })
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Contact | undefined>()
  const [pendingDelete, setPendingDelete] = useState<Contact | undefined>()
  const sorted = useMemo(() => [...contacts].sort((a, b) => a.name.localeCompare(b.name)), [contacts])

  const save = () => {
    const result = contactSchema.safeParse(draft)
    if (!result.success) return
    upsertContact({ id: editing?.id ?? result.data.gameNumber, ...result.data })
    setDraft({ name: '', gameNumber: '', imageUrl: '' })
    setEditing(undefined)
    setModalOpen(false)
  }

  const openEditor = (contact?: Contact) => {
    setEditing(contact)
    setDraft(contact ?? { name: '', gameNumber: '', imageUrl: '' })
    setModalOpen(true)
  }

  return (
    <div className="h-full overflow-y-auto bg-zinc-50 pb-8 pt-2">
      <Header
        title="Contacts"
        action={
          <IconButton onClick={() => openEditor()} aria-label="Add contact">
            <Plus size={20} />
          </IconButton>
        }
      />
      <div className="space-y-3 px-4">
        {sorted.map((contact) => (
          <Pane key={contact.id} className="flex items-center gap-3">
            <img src={contact.imageUrl} className="h-12 w-12 rounded-full object-cover" alt="" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{contact.name}</p>
              <p className="text-sm text-zinc-500">#{contact.gameNumber}</p>
            </div>
            <Link to="/messages" onClick={() => openChat(contact.id)} aria-label={`Message ${contact.name}`}>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-zinc-100 text-zinc-900 transition active:scale-95">
                <MessageCircle size={18} />
              </span>
            </Link>
            <IconButton onClick={() => openEditor(contact)} aria-label="Edit contact">
              <Pencil size={18} />
            </IconButton>
            <IconButton onClick={() => setPendingDelete(contact)} aria-label="Delete contact">
              <Trash2 size={18} />
            </IconButton>
          </Pane>
        ))}
      </div>
      <Modal open={modalOpen} title={editing ? 'Edit Contact' : 'New Contact'} onClose={() => setModalOpen(false)}>
        <div className="space-y-3">
          <Field
            placeholder="Name"
            value={draft.name}
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
          />
          <Field
            placeholder="Game Number"
            value={draft.gameNumber}
            onChange={(event) => setDraft({ ...draft, gameNumber: event.target.value })}
          />
          <Field
            placeholder="Profile Image URL"
            value={draft.imageUrl}
            onChange={(event) => setDraft({ ...draft, imageUrl: event.target.value })}
          />
          <PrimaryButton onClick={save} className="w-full">
            Save Contact
          </PrimaryButton>
        </div>
      </Modal>
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        message={`Remove ${pendingDelete?.name ?? 'this contact'} from your phone?`}
        onCancel={() => setPendingDelete(undefined)}
        onConfirm={() => {
          if (pendingDelete) deleteContact(pendingDelete.id)
          setPendingDelete(undefined)
        }}
      />
    </div>
  )
}
