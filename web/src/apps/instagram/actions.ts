import { nuiAction } from '../../lib/nuiAction'

export const instagramActions = {
  createPost: (payload: unknown) => nuiAction('phone:instagram:createPost', payload),
  likePost: (postId: string, liked: boolean) => nuiAction('phone:instagram:likePost', { postId, liked }),
  createComment: (postId: string, body: string) => nuiAction('phone:instagram:createComment', { postId, body }),
  createStory: (imageUrl: string) => nuiAction('phone:instagram:createStory', { imageUrl }),
  viewStory: (storyId: string) => nuiAction('phone:instagram:viewStory', { storyId }),
}
