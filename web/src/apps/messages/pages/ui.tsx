import { Link } from '@tanstack/react-router'
import { ChevronLeft, MapPin, MoreHorizontal, Phone, Trash2, Video } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ActionMenu, ConfirmDialog, Field, Header, Pane } from '../../../components/ui'
import { usePhoneStore } from '../../../store/phoneStore'
import type { Message } from '../../../types/phone'

const imageUrlPattern = /^https?:\/\/.+\.(png|jpe?g|webp|gif)(\?.*)?$/i
const linkPattern = /^https?:\/\//i

export function MessagesPage() {
  const { contacts, messages, sendMessage, deleteMessage, startCall, selectedChatContactId, openChat } = usePhoneStore()
  const [body, setBody] = useState('')
  const [pendingDelete, setPendingDelete] = useState<Message | undefined>()
  const contact = contacts.find((item) => item.id === selectedChatContactId)
  const thread = useMemo(() => messages.filter((message) => message.contactId === contact?.id), [contact?.id, messages])
  const chats = useMemo(
    () =>
      contacts
        .map((contact) => ({
          contact,
          latest: [...messages].reverse().find((message) => message.contactId === contact.id),
        }))
        .filter((chat) => chat.latest),
    [contacts, messages],
  )

  const send = (kind: 'text' | 'image' | 'location' = imageUrlPattern.test(body) ? 'image' : 'text') => {
    if (!contact || (!body && kind !== 'location')) return
    sendMessage({
      contactId: contact.id,
      sender: 'me',
      body: kind === 'location' ? 'Shared current GPS location' : body,
      kind,
    })
    setBody('')
  }

  return (
    <div className="flex h-full flex-col bg-zinc-50 pt-2">
      {!contact && <Header title="Messages" />}
      {!contact && (
        <div className="space-y-3 px-4">
          {chats.map(({ contact, latest }) => (
            <button key={contact.id} onClick={() => openChat(contact.id)} className="w-full text-left">
              <Pane className="flex items-center gap-3 !bg-white !text-zinc-950">
                <img src={contact.imageUrl} className="h-14 w-14 rounded-full object-cover" alt="" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{contact.name}</p>
                  <p className="truncate text-sm text-zinc-500">
                    {latest?.deleted ? 'This message was deleted.' : latest?.body}
                  </p>
                </div>
                <span className="text-xs text-zinc-400">{latest?.createdAt}</span>
              </Pane>
            </button>
          ))}
        </div>
      )}
      {contact && (
        <>
          <div className="flex items-center gap-3 border-b border-zinc-200 bg-white/90 px-4 py-3 backdrop-blur">
            <button onClick={() => openChat('')} aria-label="Back to chats">
              <ChevronLeft size={22} />
            </button>
            <img src={contact.imageUrl} className="h-9 w-9 rounded-full object-cover" alt="" />
            <b className="min-w-0 flex-1 truncate">{contact.name}</b>
            <Link to="/call" onClick={() => startCall(contact.gameNumber, false)}>
              <Phone size={20} />
            </Link>
            <Link to="/call" onClick={() => startCall(contact.gameNumber, true)}>
              <Video size={20} />
            </Link>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto px-4 py-4">
            {thread.map((message) => (
              <div
                key={message.id}
                className={`flex items-end gap-2 ${message.sender === 'me' ? 'justify-end' : 'justify-start'}`}
              >
                {message.sender === 'me' && !message.deleted && (
                  <button
                    onClick={() => setPendingDelete(message)}
                    className="mb-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-zinc-500 shadow-sm transition active:scale-95"
                    aria-label="Delete message"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
                <Pane
                  className={`max-w-[76%] ${
                    message.sender === 'me' ? '!bg-blue-500 !text-white' : '!bg-white !text-zinc-950'
                  }`}
                >
                  {message.deleted ? (
                    <em className="text-sm opacity-75">This message was deleted.</em>
                  ) : imageUrlPattern.test(message.body) ? (
                    <img src={message.body} className="max-h-40 rounded-2xl object-cover" alt="" />
                  ) : linkPattern.test(message.body) ? (
                    <a href={message.body} className="break-all underline">
                      {message.body}
                    </a>
                  ) : (
                    <p className="break-words text-sm">{message.body}</p>
                  )}
                </Pane>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 border-t border-zinc-200 bg-white p-3">
            <ActionMenu
              label={<MoreHorizontal size={18} />}
              items={[
                { label: 'Location', icon: <MapPin size={17} />, onSelect: () => send('location') },
                { label: 'Image URL', onSelect: () => setBody('https://') },
              ]}
            />
            <Field placeholder="Text or image URL" value={body} onChange={(event) => setBody(event.target.value)} />
            <button
              onClick={() => send()}
              className="rounded-full bg-blue-500 px-4 py-2 text-sm font-semibold text-white"
            >
              Send
            </button>
          </div>
        </>
      )}
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        message="Delete this message? The bubble will be replaced with a deleted placeholder."
        onCancel={() => setPendingDelete(undefined)}
        onConfirm={() => {
          if (pendingDelete) deleteMessage(pendingDelete.id)
          setPendingDelete(undefined)
        }}
      />
    </div>
  )
}
