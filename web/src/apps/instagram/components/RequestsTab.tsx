import { Pane } from '../../../components/ui'
import { socialProfiles } from '../../../consts/mockData'

type RequestsTabProps = {
  followRequests: string[]
  onApprove: (id: string) => void
}

export function RequestsTab({ followRequests, onApprove }: RequestsTabProps) {
  return (
    <div className="space-y-3 px-4">
      <h2 className="text-[24px] font-bold">Follow Requests</h2>
      {followRequests.length === 0 && <Pane className="text-center text-sm text-zinc-500">No pending requests.</Pane>}
      {followRequests.map((id) => {
        const profile = socialProfiles.find((profile) => profile.id === id)
        if (!profile) return null

        return (
          <Pane key={id} className="flex items-center gap-3">
            <img src={profile.avatarUrl} className="h-12 w-12 rounded-full object-cover" alt="" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{profile.name}</p>
              <p className="text-sm text-zinc-500">{profile.handle}</p>
            </div>
            <button
              onClick={() => onApprove(id)}
              className="rounded-full bg-blue-500 px-4 py-2 text-xs font-bold text-white"
            >
              Approve
            </button>
          </Pane>
        )
      })}
    </div>
  )
}
