// SPDX-License-Identifier: AGPL-3.0-only
import { useSearchParams } from 'react-router'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { BlockFrame, BlockSkeleton } from '@/components/grammar/BlockFrame'
import { NoticeLine } from '@/components/grammar/FixedLines'
import { RoleButton } from '@/components/grammar/RoleButton'
import { PageHeader } from '@/components/grammar/parts'
import { ListPage } from '@/components/grammar/shapes'
import { reloadPage } from '@/utils/updateReload'

export const playgroundCatalogueHeading = {
  eyebrow: 'Playground',
  title: 'Explore cryptographic operations and models',
  summary: 'Pick a category, jump into a full playground, or start with what fits your role.',
}

export const playgroundScopeDescription =
  'Execution badges distinguish real cryptography (sample operations on real algorithms), protocol models, calculators, simulations, deterministic demonstrations and sandbox-only scenarios. Docker sandbox scenarios use a separate access-gated runtime. A model or calculator is not evidence of network interoperability.'

export function PlaygroundCatalogueFallback({ state }: { state: 'loading' | 'error' }) {
  const [params] = useSearchParams()
  const query = params.get('q')?.trim()
  const heading = query
    ? { ...playgroundCatalogueHeading, title: `Results for “${query}”`, summary: '' }
    : playgroundCatalogueHeading
  const forYou = usePersonaForYou('/playground')
  const phoneGutter = usePhoneGutter()
  const section = query ? 'Search results' : 'All tools'
  return (
    <ListPage
      className={phoneGutter}
      header={<PageHeader {...heading} titleClassName="page-title" forYou={forYou} />}
      notice={
        <NoticeLine
          about="runs in your browser or a sandbox"
          notA="production crypto"
          more={<p>{playgroundScopeDescription}</p>}
        />
      }
      filters={
        state === 'loading' && (
          <div data-filter-part aria-hidden="true" className="flex flex-wrap gap-1.5">
            <RoleButton disabled className="md:hidden">
              Filters
            </RoleButton>
            {['Difficulty', 'Runs', 'Search playground'].map((name) => (
              <RoleButton dense disabled key={name} className="hidden md:inline-flex">
                {name}
              </RoleButton>
            ))}
          </div>
        )
      }
      tiles={
        !query &&
        state === 'loading' && (
          <BlockFrame
            title="By difficulty"
            status="loading"
            skeleton={<BlockSkeleton rows={2} height={48} />}
          />
        )
      }
      main={
        <BlockFrame title={section} status={state} errorThing="the tools" onRetry={reloadPage} />
      }
    />
  )
}
