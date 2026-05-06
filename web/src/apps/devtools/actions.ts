import { fetchNui } from '../../utils/fetch'

export const devtoolsActions = {
  callback: (eventName: string, payload: unknown) => fetchNui(eventName, payload, { ok: true }),
  sendMessage: (eventName: string, payload: unknown) => {
    window.dispatchEvent(
      new MessageEvent('message', {
        data: {
          type: eventName,
          data: payload,
        },
      }),
    )
  },
}
