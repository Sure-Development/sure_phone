import { fetchNui } from '../utils/fetch'

export const nuiAction = (eventName: string, data?: unknown) => {
  void fetchNui(eventName, data, { ok: true })
}
