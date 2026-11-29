import { Badge } from '@/admin/components/ui/badge'
import type { Post } from '../../interfaces/content'
import { postState, STATE_CLASSES, STATE_LABELS } from '../utils/post-status'

export function PostStatusBadge({ post }: { post: Pick<Post, 'published' | 'publishedAt'> }) {
  const s = postState(post)
  return <Badge className={STATE_CLASSES[s]}>{STATE_LABELS[s]}</Badge>
}
