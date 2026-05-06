import { ChevronLeft, Grid3X3, Heart, MessageCircle, Plus, Radio, Search, Send, UsersRound } from 'lucide-react'
import { useMemo, useState } from 'react'
import { SearchBar } from '../../../components/SearchBar'
import { Field, Header, IconButton, Modal, Pane, PrimaryButton } from '../../../components/ui'
import { defaultProfile, instagramPosts, socialProfiles, stories as seedStories } from '../../../consts/mockData'
import type { InstagramPost, Story } from '../../../types/phone'
import { instagramActions } from '../actions'
import { GalleryPicker } from '../components/GalleryPicker'
import { InstagramTabBar } from '../components/InstagramTabBar'
import { RequestsTab } from '../components/RequestsTab'
import { StoryRail } from '../components/StoryRail'

type View = 'feed' | 'requests' | 'profile'
type Screen = 'main' | 'search' | 'otherProfile'
type SocialPost = InstagramPost & { liked: boolean; comments: string[] }

export function InstagramPage() {
  const [view, setView] = useState<View>('feed')
  const [screen, setScreen] = useState<Screen>('main')
  const [posts, setPosts] = useState<SocialPost[]>(
    instagramPosts.map((post) => ({ ...post, liked: false, comments: [] })),
  )
  const [stories, setStories] = useState<Story[]>(seedStories)
  const [modalOpen, setModalOpen] = useState(false)
  const [storyPickerOpen, setStoryPickerOpen] = useState(false)
  const [storyIndex, setStoryIndex] = useState<number | undefined>()
  const [commentPostId, setCommentPostId] = useState<string | undefined>()
  const [profileName, setProfileName] = useState(defaultProfile.name)
  const [profileImageUrl, setProfileImageUrl] = useState(
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop',
  )
  const [privateAccount, setPrivateAccount] = useState(false)
  const [profilePhotoPickerOpen, setProfilePhotoPickerOpen] = useState(false)
  const [draft, setDraft] = useState({ imageUrl: '', caption: '' })
  const [comments, setComments] = useState<Record<string, string>>({})
  const [query, setQuery] = useState('')
  const [activeProfileId, setActiveProfileId] = useState<string | undefined>()
  const [followRequests, setFollowRequests] = useState<string[]>([])
  const filteredProfiles = useMemo(
    () =>
      socialProfiles.filter((profile) =>
        `${profile.name} ${profile.handle}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [query],
  )

  const addPost = () => {
    if (!draft.imageUrl || !draft.caption) return
    instagramActions.createPost(draft)
    setPosts([
      {
        id: `ig-custom-${posts.length + 1}`,
        author: profileName,
        avatarUrl: profileImageUrl,
        imageUrl: draft.imageUrl,
        caption: draft.caption,
        likes: 0,
        liked: false,
        comments: [],
      },
      ...posts,
    ])
    setDraft({ imageUrl: '', caption: '' })
    setModalOpen(false)
  }

  const toggleLike = (id: string) => {
    const post = posts.find((post) => post.id === id)
    instagramActions.likePost(id, !post?.liked)
    setPosts((current) =>
      current.map((post) =>
        post.id === id ? { ...post, liked: !post.liked, likes: post.liked ? post.likes - 1 : post.likes + 1 } : post,
      ),
    )
  }

  const addComment = (id: string) => {
    const comment = comments[id]
    if (!comment) return
    instagramActions.createComment(id, comment)
    setPosts((current) =>
      current.map((post) => (post.id === id ? { ...post, comments: [...post.comments, comment] } : post)),
    )
    setComments((current) => ({ ...current, [id]: '' }))
  }

  const addStoryFromPhoto = (imageUrl: string) => {
    instagramActions.createStory(imageUrl)
    setStories([{ id: `story-custom-${stories.length + 1}`, author: 'Your story', imageUrl }, ...stories])
    setStoryPickerOpen(false)
  }

  const commentPost = posts.find((post) => post.id === commentPostId)
  const activeProfile = socialProfiles.find((profile) => profile.id === activeProfileId)

  if (commentPost) {
    return (
      <div className="flex h-full flex-col bg-white pt-2">
        <div className="flex items-center gap-3 border-b border-zinc-100 px-4 pb-3">
          <button onClick={() => setCommentPostId(undefined)} aria-label="Back to feed">
            <ChevronLeft size={23} />
          </button>
          <h1 className="text-[24px] font-bold">Comments</h1>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="mb-4 flex gap-3">
            <img src={commentPost.avatarUrl} className="h-10 w-10 rounded-full object-cover" alt="" />
            <p className="text-sm">
              <b>{commentPost.author}</b> {commentPost.caption}
            </p>
          </div>
          <div className="space-y-3">
            {commentPost.comments.map((comment, index) => (
              <div key={index} className="flex gap-3">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-zinc-100 text-xs font-bold">
                  {profileName[0]}
                </div>
                <p className="text-sm">
                  <b>{profileName}</b> {comment}
                </p>
              </div>
            ))}
          </div>
        </div>
        <div className="flex gap-2 border-t border-zinc-100 bg-white p-3">
          <Field
            placeholder="Add a comment"
            value={comments[commentPost.id] ?? ''}
            onChange={(event) => setComments((current) => ({ ...current, [commentPost.id]: event.target.value }))}
          />
          <IconButton onClick={() => addComment(commentPost.id)} aria-label="Send comment">
            <Send size={16} />
          </IconButton>
        </div>
      </div>
    )
  }

  if (screen === 'otherProfile' && activeProfile) {
    const requested = followRequests.includes(activeProfile.id)
    const activeProfilePosts = posts.filter((post) => post.author === activeProfile.name)
    const visiblePosts = activeProfilePosts.length > 0 ? activeProfilePosts : posts.slice(0, 3)

    return (
      <div className="h-full overflow-y-auto bg-white pt-2">
        <div className="flex items-center gap-3 px-4 pb-4">
          <button onClick={() => setScreen('search')} aria-label="Back to search">
            <ChevronLeft size={23} />
          </button>
          <h1 className="text-[24px] font-bold">{activeProfile.handle}</h1>
        </div>
        <div className="space-y-4 px-4">
          <Pane>
            <div className="flex items-center gap-4">
              <img src={activeProfile.avatarUrl} className="h-20 w-20 rounded-full object-cover" alt="" />
              <div className="grid flex-1 grid-cols-2 gap-3 text-center">
                <div>
                  <p className="font-bold">{activeProfile.followers}</p>
                  <p className="text-xs text-zinc-500">Followers</p>
                </div>
                <div>
                  <p className="font-bold">{activeProfile.following}</p>
                  <p className="text-xs text-zinc-500">Following</p>
                </div>
              </div>
            </div>
            <p className="mt-4 font-bold">{activeProfile.name}</p>
            <p className="mt-1 text-sm text-zinc-600">{activeProfile.bio}</p>
            <PrimaryButton
              onClick={() =>
                setFollowRequests((current) =>
                  current.includes(activeProfile.id) ? current : [...current, activeProfile.id],
                )
              }
              className={`mt-4 w-full ${requested ? 'bg-zinc-200 text-zinc-700 shadow-none' : 'bg-blue-500'}`}
            >
              {requested ? 'Requested' : 'Request to Follow'}
            </PrimaryButton>
          </Pane>
          <div>
            <div className="mb-3 flex items-center justify-between px-1">
              <h2 className="text-lg font-bold">Posts</h2>
              <Grid3X3 size={18} className="text-zinc-400" />
            </div>
            <div className="grid grid-cols-3 gap-1">
              {visiblePosts.map((post) => (
                <img
                  key={`${activeProfile.id}-${post.id}`}
                  src={post.imageUrl}
                  className="aspect-square rounded-lg object-cover"
                  alt=""
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (screen === 'search') {
    return (
      <div className="h-full overflow-y-auto bg-white pt-2">
        <div className="flex items-center gap-3 px-4 pb-4">
          <button onClick={() => setScreen('main')} aria-label="Back to Instagram">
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
              <Pane className="flex items-center gap-3">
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
    <div className="flex h-full flex-col bg-white pt-2">
      <Header
        title="Instagram"
        action={
          <div className="flex gap-2">
            <IconButton onClick={() => setModalOpen(true)} aria-label="Add Instagram post">
              <Plus size={20} />
            </IconButton>
            <IconButton onClick={() => setScreen('search')} aria-label="Search people">
              <Search size={19} />
            </IconButton>
            <IconButton onClick={() => setView('requests')} aria-label="Follow requests">
              <UsersRound size={19} />
            </IconButton>
            <IconButton aria-label="Live mode">
              <Radio size={19} />
            </IconButton>
          </div>
        }
      />
      <div className="flex-1 overflow-y-auto pb-20">
        {view === 'feed' ? (
          <>
            <StoryRail
              stories={stories}
              onAdd={() => setStoryPickerOpen(true)}
              onView={(storyId, index) => {
                instagramActions.viewStory(storyId)
                setStoryIndex(index)
              }}
            />
            <div className="space-y-5 px-4">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="overflow-hidden rounded-[28px] border border-zinc-100 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.08)]"
                >
                  <div className="flex items-center gap-3 p-3">
                    <img src={post.avatarUrl} className="h-9 w-9 rounded-full object-cover" alt="" />
                    <button
                      onClick={() => {
                        const profile = socialProfiles.find((profile) => profile.name === post.author)
                        if (profile) {
                          setActiveProfileId(profile.id)
                          setScreen('otherProfile')
                        }
                      }}
                      className="font-semibold"
                    >
                      {post.author}
                    </button>
                  </div>
                  <img src={post.imageUrl} className="aspect-square w-full object-cover" alt="" />
                  <div className="space-y-3 p-3">
                    <div className="flex gap-4">
                      <button
                        onClick={() => toggleLike(post.id)}
                        className={post.liked ? 'text-red-500' : 'text-zinc-950'}
                      >
                        <Heart size={22} fill={post.liked ? 'currentColor' : 'none'} />
                      </button>
                      <button onClick={() => setCommentPostId(post.id)}>
                        <MessageCircle size={22} />
                      </button>
                    </div>
                    <p className="text-sm">
                      <b>{post.likes} likes</b> {post.caption}
                    </p>
                    <button onClick={() => setCommentPostId(post.id)} className="text-sm text-zinc-400">
                      View {post.comments.length} comments
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : view === 'requests' ? (
          <RequestsTab
            followRequests={followRequests}
            onApprove={(id) => setFollowRequests((current) => current.filter((item) => item !== id))}
          />
        ) : (
          <div className="space-y-4 px-4">
            <Pane>
              <div className="flex items-center gap-4">
                <img src={profileImageUrl} className="h-20 w-20 rounded-full object-cover" alt="" />
                <div className="flex-1">
                  <Field value={profileName} onChange={(event) => setProfileName(event.target.value)} />
                  <p className="mt-2 text-sm text-zinc-500">{posts.length} posts</p>
                </div>
              </div>
            </Pane>
            <Pane className="space-y-3">
              <p className="text-sm font-semibold">Profile Image</p>
              <Field
                value={profileImageUrl}
                onChange={(event) => setProfileImageUrl(event.target.value)}
                placeholder="Profile image URL"
              />
              <PrimaryButton onClick={() => setProfilePhotoPickerOpen(true)} className="w-full bg-blue-500">
                Select From Gallery
              </PrimaryButton>
            </Pane>
            <Pane className="flex items-center justify-between">
              <div>
                <p className="font-semibold">Private Account</p>
                <p className="text-sm text-zinc-500">
                  {privateAccount ? 'Follow requests required' : 'Public profile'}
                </p>
              </div>
              <button
                onClick={() => setPrivateAccount((value) => !value)}
                className={`relative h-8 w-[52px] rounded-full transition ${privateAccount ? 'bg-[#34c759]' : 'bg-zinc-300'}`}
              >
                <span
                  className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition ${privateAccount ? 'left-[23px]' : 'left-1'}`}
                />
              </button>
            </Pane>
            <div className="grid grid-cols-3 gap-1">
              {posts.map((post) => (
                <img key={post.id} src={post.imageUrl} className="aspect-square rounded-lg object-cover" alt="" />
              ))}
            </div>
            <div className="flex justify-center text-zinc-400">
              <Grid3X3 size={18} />
            </div>
          </div>
        )}
      </div>
      <InstagramTabBar view={view} requestCount={followRequests.length} onChange={setView} />
      <Modal open={modalOpen} title="New Post" onClose={() => setModalOpen(false)}>
        <div className="space-y-3">
          <Field
            placeholder="Image URL"
            value={draft.imageUrl}
            onChange={(event) => setDraft({ ...draft, imageUrl: event.target.value })}
          />
          <Field
            placeholder="Caption"
            value={draft.caption}
            onChange={(event) => setDraft({ ...draft, caption: event.target.value })}
          />
          <PrimaryButton onClick={addPost} className="w-full">
            Publish
          </PrimaryButton>
        </div>
      </Modal>
      <Modal open={storyPickerOpen} title="Choose From Photos" onClose={() => setStoryPickerOpen(false)}>
        <GalleryPicker onSelect={addStoryFromPhoto} />
      </Modal>
      <Modal open={profilePhotoPickerOpen} title="Profile Photo" onClose={() => setProfilePhotoPickerOpen(false)}>
        <GalleryPicker
          onSelect={(url) => {
            setProfileImageUrl(url)
            setProfilePhotoPickerOpen(false)
          }}
        />
      </Modal>
      <Modal
        open={storyIndex !== undefined}
        title={stories[storyIndex ?? 0]?.author ?? 'Story'}
        onClose={() => setStoryIndex(undefined)}
      >
        {storyIndex !== undefined && (
          <img src={stories[storyIndex].imageUrl} className="max-h-[560px] w-full rounded-[28px] object-cover" alt="" />
        )}
      </Modal>
    </div>
  )
}
