// SPDX-License-Identifier: AGPL-3.0-only
import { BlockFrame, BlockSkeleton, PageHeader, ReadingPage } from '@/components/grammar'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'

const readingRoutes = {
  about: {
    eyebrow: 'About',
    title: 'About PQC Today',
    summary: 'What the hub is, how it adapts to you, its data and trust engine.',
    blocks: ['What the hub holds', 'About'],
  },
  terms: {
    eyebrow: 'Terms',
    title: 'Terms of Service',
    summary: 'Legal terms governing the use of PQC Today and its embedded cryptographic software',
    blocks: ['Terms'],
  },
  editorial: {
    eyebrow: 'Policy',
    title: 'Editorial Independence',
    summary:
      'The binding policy that governs how sponsorship and editorial content interact at PQC Today.',
    blocks: ['Editorial Independence'],
  },
  faq: {
    eyebrow: 'FAQ',
    title: 'PQC Frequently Asked Questions',
    summary: 'Answers about post-quantum cryptography.',
    blocks: ['Questions'],
  },
}

export function ReadingRouteLoading({ page }: { page: keyof typeof readingRoutes }) {
  const { eyebrow, title, summary, blocks } = readingRoutes[page]
  const gutter = usePhoneGutter()
  return (
    <ReadingPage
      className={gutter}
      header={
        <PageHeader eyebrow={eyebrow} title={title} titleClassName="page-title" summary={summary} />
      }
      body={blocks.map((name) => (
        <BlockFrame
          key={name}
          title={name}
          status="loading"
          skeleton={<BlockSkeleton rows={5} />}
        />
      ))}
    />
  )
}
