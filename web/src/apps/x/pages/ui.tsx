import {
  BadgeCheck,
  ChevronLeft,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Repeat2,
  Search,
  Send,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { SearchBar } from '../../../components/SearchBar'
import { Field, Header, IconButton, Modal, Pane, PrimaryButton, SegmentedControl } from '../../../components/ui'
import { defaultProfile, socialProfiles, tweets } from '../../../consts/mockData'
import { xActions } from '../actions'
import { GalleryPicker } from '../components/GalleryPicker'
import { XProfileCard } from '../components/XProfileCard'

type View = 'feed' | 'profile'
type Screen = 'main' | 'search' | 'otherProfile'
type XPost = {
  id: string
  author: string
  handle: string
  body: string
  avatarUrl: string
  verified: boolean
  createdAt: string
  liked: boolean
  likes: number
  reposts: number
  comments: string[]
}

export function XPage() {
  const [view, setView] = useState<View>('feed')
  const [profileName, setProfileName] = useState(defaultProfile.name)
  const [profileHandle, setProfileHandle] = useState('@sure')
  const [profileImageUrl, setProfileImageUrl] = useState(
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop',
  )
  const [profilePhotoPickerOpen, setProfilePhotoPickerOpen] = useState(false)
  const [items, setItems] = useState<XPost[]>(
    tweets.map((tweet, index) => ({
      ...tweet,
      avatarUrl: socialProfiles[index % socialProfiles.length]?.avatarUrl ?? profileImageUrl,
      verified: index !== 1,
      createdAt: index === 0 ? '2h' : index === 1 ? '4h' : '8h',
      liked: false,
      likes: index === 0 ? 750 : index === 1 ? 89 : 234,
      reposts: index === 0 ? 422 : index === 1 ? 12 : 34,
      comments: [],
    })),
  )
  const [body, setBody] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [comments, setComments] = useState<Record<string, string>>({})
  const [commentPostId, setCommentPostId] = useState<string | undefined>()
  const [screen, setScreen] = useState<Screen>('main')
  const [query, setQuery] = useState('')
  const [activeProfileId, setActiveProfileId] = useState<string | undefined>()
  const filteredProfiles = useMemo(
    () =>
      socialProfiles.filter((profile) =>
        `${profile.name} ${profile.handle}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [query],
  )

  const post = () => {
    if (!body) return
    xActions.createPost(body)
    setItems([
      {
        id: `tw-custom-${items.length + 1}`,
        author: profileName,
        handle: profileHandle,
        body,
        avatarUrl: profileImageUrl,
        verified: true,
        createdAt: 'now',
        liked: false,
        likes: 0,
        reposts: 0,
        comments: [],
      },
      ...items,
    ])
    setBody('')
    setModalOpen(false)
  }

  const toggleLike = (id: string) => {
    const post = items.find((item) => item.id === id)
    xActions.likePost(id, !post?.liked)
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, liked: !item.liked, likes: item.liked ? item.likes - 1 : item.likes + 1 } : item,
      ),
    )
  }

  const addComment = (id: string) => {
    const comment = comments[id]
    if (!comment) return
    xActions.createComment(id, comment)
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, comments: [...item.comments, comment] } : item)),
    )
    setComments((current) => ({ ...current, [id]: '' }))
  }

  const commentPost = items.find((item) => item.id === commentPostId)
  const activeProfile = socialProfiles.find((profile) => profile.id === activeProfileId)

  if (commentPost) {
    return (
      <div className="flex h-full flex-col bg-black pt-2 text-white">
        <div className="flex items-center gap-3 border-b border-white/10 px-4 pb-3">
          <button onClick={() => setCommentPostId(undefined)} aria-label="Back to X feed">
            <ChevronLeft size={23} />
          </button>
          <h1 className="text-[24px] font-bold">Replies</h1>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <Pane className="mb-4 border border-white/10 bg-zinc-950 text-white">
            <p className="font-semibold">
              {commentPost.author} <span className="font-normal text-zinc-500">{commentPost.handle}</span>
            </p>
            <p className="mt-2 text-[15px] leading-5">{commentPost.body}</p>
          </Pane>
          <div className="space-y-3">
            {commentPost.comments.map((comment, index) => (
              <div key={index} className="rounded-3xl bg-zinc-950 p-3 text-sm text-zinc-200">
                <b>{profileHandle}</b> {comment}
              </div>
            ))}
          </div>
        </div>
        <div className="flex gap-2 border-t border-white/10 bg-black p-3">
          <Field
            placeholder="Post your reply"
            value={comments[commentPost.id] ?? ''}
            onChange={(event) => setComments((current) => ({ ...current, [commentPost.id]: event.target.value }))}
          />
          <IconButton onClick={() => addComment(commentPost.id)} aria-label="Reply" className="bg-white text-black">
            <Send size={16} />
          </IconButton>
        </div>
      </div>
    )
  }

  if (screen === 'otherProfile' && activeProfile) {
    const activeProfilePosts = items.filter(
      (item) => item.handle === activeProfile.handle || item.author === activeProfile.name,
    )
    const visiblePosts = (activeProfilePosts.length > 0 ? activeProfilePosts : items.slice(0, 3)).map((item) => ({
      ...item,
      author: activeProfile.name,
      handle: activeProfile.handle,
      avatarUrl: activeProfile.avatarUrl,
    }))

    return (
      <div className="h-full overflow-y-auto bg-black pt-2 text-white">
        <div className="flex items-center gap-3 px-4 pb-4">
          <button onClick={() => setScreen('search')} aria-label="Back to search">
            <ChevronLeft size={23} />
          </button>
          <h1 className="text-[24px] font-bold">{activeProfile.handle}</h1>
        </div>
        <div className="space-y-4 px-4">
          <XProfileCard profile={activeProfile} />
        </div>
        <div className="mt-4 border-t border-white/10">
          {visiblePosts.map((post) => (
            <XTimelinePost
              key={`${activeProfile.id}-${post.id}`}
              post={post}
              onOpenProfile={() => undefined}
              onLike={() => toggleLike(post.id)}
              onComment={() => setCommentPostId(post.id)}
            />
          ))}
        </div>
      </div>
    )
  }

  if (screen === 'search') {
    return (
      <div className="h-full overflow-y-auto bg-black pt-2 text-white">
        <div className="flex items-center gap-3 px-4 pb-4">
          <button onClick={() => setScreen('main')} aria-label="Back to X">
            <ChevronLeft size={23} />
          </button>
          <div className="flex-1">
            <SearchBar value={query} onChange={setQuery} placeholder="Search people" />
          </div>
        </div>
        <div className="space-y-3 px-4">
          {filteredProfiles.map((profile) => (
            <button
              key={profile.id}
              onClick={() => {
                setActiveProfileId(profile.id)
                setScreen('otherProfile')
              }}
              className="w-full text-left"
            >
              <Pane className="flex items-center gap-3 bg-zinc-950 text-white">
                <img src={profile.avatarUrl} className="h-12 w-12 rounded-full object-cover" alt="" />
                <span>
                  <span className="block font-semibold">{profile.name}</span>
                  <span className="text-sm text-zinc-500">{profile.handle}</span>
                </span>
              </Pane>
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto bg-black pb-8 pt-2 text-white">
      <Header
        title="X"
        inverted
        action={
          <div className="flex gap-2">
            <IconButton onClick={() => setScreen('search')} aria-label="Search people" className="bg-white text-black">
              <Search size={20} />
            </IconButton>
            <IconButton onClick={() => setModalOpen(true)} aria-label="Add X post" className="bg-white text-black">
              <Plus size={20} />
            </IconButton>
          </div>
        }
      />
      <div className="px-4 pb-4">
        <SegmentedControl
          value={view}
          onChange={setView}
          options={[
            { label: 'Feed', value: 'feed' },
            { label: 'Profile', value: 'profile' },
          ]}
        />
      </div>
      {view === 'feed' ? (
        <div className="border-t border-white/10">
          {items.map((post) => (
            <XTimelinePost
              key={post.id}
              post={post}
              onOpenProfile={() => {
                const profile = socialProfiles.find(
                  (profile) => profile.handle === post.handle || profile.name === post.author,
                )
                if (profile) {
                  setActiveProfileId(profile.id)
                  setScreen('otherProfile')
                }
              }}
              onLike={() => toggleLike(post.id)}
              onComment={() => setCommentPostId(post.id)}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-4 px-4">
          <XProfileCard
            editable
            name={profileName}
            handle={profileHandle}
            imageUrl={profileImageUrl}
            postCount={items.filter((item) => item.handle === profileHandle).length}
            onNameChange={setProfileName}
            onHandleChange={setProfileHandle}
            onImageUrlChange={setProfileImageUrl}
            onSelectGallery={() => setProfilePhotoPickerOpen(true)}
          />
        </div>
      )}
      <Modal open={modalOpen} title="New Post" onClose={() => setModalOpen(false)}>
        <div className="space-y-3">
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="What's happening?"
            className="min-h-28 w-full resize-none rounded-3xl bg-zinc-100 p-4 text-sm text-zinc-950 outline-none"
          />
          <PrimaryButton onClick={post} className="w-full">
            Post
          </PrimaryButton>
        </div>
      </Modal>
      <Modal open={profilePhotoPickerOpen} title="Profile Photo" onClose={() => setProfilePhotoPickerOpen(false)}>
        <GalleryPicker
          onSelect={(url) => {
            setProfileImageUrl(url)
            setProfilePhotoPickerOpen(false)
          }}
        />
      </Modal>
    </div>
  )
}

function XTimelinePost({
  post,
  onOpenProfile,
  onLike,
  onComment,
}: {
  post: XPost
  onOpenProfile: () => void
  onLike: () => void
  onComment: () => void
}) {
  return (
    <article className="border-b border-white/10 px-4 py-3">
      <div className="flex gap-3">
        <button onClick={onOpenProfile} className="shrink-0">
          <img src={post.avatarUrl} className="h-10 w-10 rounded-full object-cover" alt="" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <button onClick={onOpenProfile} className="min-w-0 flex-1 text-left">
              <span className="flex min-w-0 items-center gap-1">
                <span className="truncate text-[15px] font-bold leading-5 text-zinc-100">{post.author}</span>
                {post.verified && <BadgeCheck size={15} className="shrink-0 fill-[#1d9bf0] text-black" />}
                <span className="shrink-0 text-[13px] text-zinc-500">{post.createdAt}</span>
              </span>
            </button>
            <button className="text-zinc-500" aria-label="More post actions">
              <MoreHorizontal size={17} />
            </button>
          </div>
          <p className="mt-0.5 text-[14px] font-medium leading-[20px] text-zinc-100">{post.body}</p>
          <div className="mt-3 grid grid-cols-3 text-[13px] font-semibold text-zinc-500">
            <button onClick={onLike} className={`flex items-center gap-2 ${post.liked ? 'text-red-400' : ''}`}>
              <Heart size={16} fill={post.liked ? 'currentColor' : 'none'} />
              {post.likes}
            </button>
            <button onClick={onComment} className="flex items-center gap-2">
              <MessageCircle size={16} />
              {post.comments.length || post.reposts}
            </button>
            <button className="flex items-center gap-2">
              <Repeat2 size={16} />
              {post.reposts}
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
