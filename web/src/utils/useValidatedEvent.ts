import { useCallback } from 'react'
import { type ZodType } from 'zod'
import { useEvent } from './useEvent'

export const useValidatedEvent = <T>(type: string, schema: ZodType<T>, handler: (data: T) => void) => {
  const validatedHandler = useCallback(
    (payload: unknown) => {
      const result = schema.safeParse(payload)

      if (!result.success) {
        console.error(`[NUI] Invalid payload for ${type}`, result.error.flatten())
        return
      }

      handler(result.data)
    },
    [handler, schema, type],
  )

  useEvent(type, validatedHandler)
}
