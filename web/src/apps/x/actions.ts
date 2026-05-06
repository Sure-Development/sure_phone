import { nuiAction } from '../../lib/nuiAction'

export const xActions = {
  createPost: (body: string) => nuiAction('phone:x:createPost', { body }),
  likePost: (postId: string, liked: boolean) => nuiAction('phone:x:likePost', { postId, liked }),
  createComment: (postId: string, body: string) => nuiAction('phone:x:createComment', { postId, body }),
}
