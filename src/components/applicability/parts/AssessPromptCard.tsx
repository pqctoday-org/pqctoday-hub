// SPDX-License-Identifier: AGPL-3.0-only
import { CardGrid } from '@/components/grammar'

/**
 * The one-card prompt a For You view shows under the profile editor while the profile is empty:
 * a question, why the full assessment sharpens the view, and the one action (block 6).
 */
export function AssessPromptCard({ title, body }: { title: string; body: string }) {
  return (
    <CardGrid
      title={title}
      hideTitle
      columns={1}
      cards={[
        {
          id: 'assess-prompt',
          title,
          body: <p className="type-small text-muted-foreground">{body}</p>,
          action: { label: 'Start assessment', href: '/assess' },
        },
      ]}
    />
  )
}
