import { nuiAction } from '../../lib/nuiAction'

export const cameraActions = {
  capture: (payload: unknown) => nuiAction('phone:camera:capture', payload),
  switchCamera: (front: boolean) => nuiAction('phone:camera:switch', { front }),
}
