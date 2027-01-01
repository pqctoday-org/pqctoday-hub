// SPDX-License-Identifier: AGPL-3.0-only
import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, useInRouterContext } from 'react-router'
import { ShieldAlert, FlaskConical, Grid3x3 } from 'lucide-react'
import { AccordionGroup, StatTiles, type StatTile } from '@/components/grammar'
import { TabIntro } from './TabIntro'
import { AlgorithmsTabFrame, LensOnlyRow, type AlgorithmsShell } from './AlgorithmsTabFrame'
import { ATTACK_PROFILES } from '@/data/implementationAttackProfiles'
import { ALL_KAT_TILES } from './katTileConfig'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { ImplementationAttacksView } from './ImplementationAttacksView'
import { KATView } from './KATView'
import { getAlgorithmDefaults, type AlgorithmSectionId } from '@/data/personaConfig'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import { useScrollToDeepLinkTarget, deepLinkSelector } from '@/hooks/useScrollToDeepLinkTarget'
import { matchAttackProfile } from './attackDeepLink'

// WS-C C-6: the public coverage matrix + open-gaps register. Lazy — it fetches
// its own generated JSON and only mounts when the section is opened.
const CoverageMatrixView = lazy(() =>
  import('./CoverageMatrixView').then((m) => ({ default: m.CoverageMatrixView }))
)

type ValidationSection = AlgorithmSectionId | 'coverage'

const isSection = (v: string | null | undefined): v is ValidationSection =>
  v === 'attacks' || v === 'kat' || v === 'coverage'

interface AlgorithmValidationViewProps {
  /** `?section=` value from the URL — deep-link wins over the persona default. */
  sectionParam?: string | null
  /** `?attack=` — an algorithm name/id; opens Implementation Attacks at its profile. */
  attackParam?: string | null
  /** `?engine=` / `?case=` — passed through to the coverage matrix. */
  engineParam?: string | null
  caseParam?: string | null
  /** `?polarity=` — passed through to the coverage matrix; implies section=coverage. */
  polarityParam?: string | null
  /** `?kat=` — the SLH-DSA KAT variant; implies section=kat. */
  katParam?: string | null
  /** URL writer (replace). Omitted → the view keeps its state locally. */
  onUpdateParams?: (updates: Record<string, string | null>) => void
  /** The Algorithms page's header, notice band and tab bar. Without it the tab shows only its own slots. */
  shell?: AlgorithmsShell
}

/**
 * "Validation" tab: the three reference views that used to be buried in the Detailed Comparison
 * tab, as one accordion (block 7): Implementation Attacks (side-channel / fault reference),
 * known-answer checks (live in-browser known-answer-test vectors) and the coverage matrix. One
 * section is open at a time and `?section=` names it; a section's own parameters (`?attack`,
 * `?kat`, `?polarity`) open it. The heavy KAT runner mounts only while its section is open.
 */
export function AlgorithmValidationView({
  sectionParam,
  attackParam,
  engineParam,
  caseParam,
  polarityParam,
  katParam,
  onUpdateParams,
  shell,
}: AlgorithmValidationViewProps = {}) {
  const inRouter = useInRouterContext()
  const isPhone = useIsMobileShell()
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const attackProfile = matchAttackProfile(attackParam)
  // Params that live inside one section open it, as ?attack opens attacks.
  const impliedSection = (): ValidationSection | null =>
    attackParam ? 'attacks' : katParam ? 'kat' : polarityParam ? 'coverage' : null
  const [open, setOpen] = useState<ValidationSection | null>(
    () =>
      (isSection(sectionParam) ? sectionParam : null) ??
      impliedSection() ??
      getAlgorithmDefaults(selectedPersona).openSections[0] ??
      null
  )

  // Same-route navigation (Back/Forward, an in-app link) changes ?section / ?attack / ?kat /
  // ?polarity without remounting: open the named section then too.
  useEffect(() => {
    const want = (isSection(sectionParam) ? sectionParam : null) ?? impliedSection()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- URL→state sync
    if (want) setOpen(want)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- impliedSection reads these params
  }, [sectionParam, attackParam, katParam, polarityParam])

  // Scroll to the linked section — but not when the reader just toggled it here (their click
  // already put it where they are looking). With no ?section, an arriving ?polarity link
  // scrolls to the coverage section — but not a polarity the reader later picks there.
  const [selfWrittenSection, setSelfWrittenSection] = useState<string | null>(null)
  const [arrivalPolarity] = useState(polarityParam)
  const linkedSection: ValidationSection | null = isSection(sectionParam)
    ? sectionParam
    : sectionParam
      ? null
      : polarityParam && polarityParam === arrivalPolarity
        ? 'coverage'
        : null
  // ?attack and ?kat scroll to their own target inside the section instead.
  const scrollSection =
    linkedSection &&
    !attackParam &&
    !(linkedSection === 'kat' && katParam) &&
    selfWrittenSection !== linkedSection
      ? linkedSection
      : null
  // block 'start': a section is taller than the viewport, so centring it would land in its
  // middle (the KAT link landed on the AES tiles).
  useScrollToDeepLinkTarget(
    scrollSection ? `section|${scrollSection}` : null,
    scrollSection ? deepLinkSelector(`validation-${scrollSection}`) : null,
    { block: 'start' }
  )

  // Opening a section writes ?section; closing it (or opening another) clears the param, and the
  // section's own parameters with it (its profile or matrix is no longer on screen).
  const change = (next: ValidationSection | null) => {
    const closing = open !== null && open !== next ? open : null
    setOpen(next)
    if (!onUpdateParams) return
    setSelfWrittenSection(next)
    onUpdateParams({
      section: next,
      ...(closing === 'attacks' ? { attack: null } : {}),
      ...(closing === 'coverage' ? { case: null, polarity: null } : {}),
      ...(closing === 'kat' ? { kat: null } : {}),
    })
  }

  const sections: Array<{
    id: ValidationSection
    icon: React.ReactNode
    label: string
    caption: string
    content: React.ReactNode
  }> = [
    {
      id: 'attacks',
      icon: <ShieldAlert size={16} />,
      label: 'Implementation Attacks',
      caption: 'Side-channel and fault-injection considerations per algorithm family.',
      content: (
        <>
          {attackParam && !attackProfile && (
            <DeepLinkNotice
              kind="not-found"
              message={`No implementation-attack profile matches "${attackParam}".`}
              onDismiss={() => onUpdateParams?.({ attack: null })}
            />
          )}
          <ImplementationAttacksView highlightProfile={attackProfile?.algorithm ?? null} />
        </>
      ),
    },
    {
      id: 'kat',
      icon: <FlaskConical size={16} />,
      label: 'Known-answer checks',
      caption:
        'Run pinned vectors in your browser. Passing checks is evidence, not a CAVP or CMVP validation.',
      content: <KATView katParam={katParam} onUpdateParams={onUpdateParams} />,
    },
    {
      id: 'coverage',
      icon: <Grid3x3 size={16} />,
      label: 'Coverage Matrix',
      caption:
        "PQC Today's PKCS#11 engine capabilities vs. its registered tests—not general algorithm or product coverage.",
      content: (
        <Suspense fallback={<p className="text-xs text-muted-foreground">Loading…</p>}>
          <CoverageMatrixView
            engineParam={engineParam}
            caseParam={caseParam}
            polarityParam={polarityParam}
            onUpdateParams={onUpdateParams}
          />
        </Suspense>
      ),
    },
  ]

  const tiles: StatTile[] = [
    {
      id: 'attacks',
      label: 'Attack profiles',
      value: String(ATTACK_PROFILES.length),
    },
    {
      id: 'kat',
      label: 'Known-answer checks',
      value: String(ALL_KAT_TILES.length),
    },
    {
      id: 'coverage',
      label: 'engines in the coverage matrix',
      value: '2',
      hint: 'C++ and Rust',
    },
  ]

  return (
    <AlgorithmsTabFrame
      shell={shell}
      intro={<TabIntro tab="validation" />}
      filters={isPhone ? undefined : <LensOnlyRow />}
      tiles={
        <StatTiles
          title="At a glance"
          hideTitle={false}
          columns={3}
          info="Passing checks is evidence, not a CAVP or CMVP validation."
          tiles={tiles}
        />
      }
      mainTarget="section-algorithm-validation"
      main={
        <div className="space-y-4">
          <p className="type-small text-muted-foreground">
            Compare implementation attacks and known-answer checks with sector risk timelines on the{' '}
            {inRouter ? (
              <Link
                to="/threats"
                className="font-semibold text-primary-legible underline underline-offset-2"
              >
                Threat Dashboard
              </Link>
            ) : (
              <a
                href="/threats"
                className="font-semibold text-primary-legible underline underline-offset-2"
              >
                Threat Dashboard
              </a>
            )}
            .
          </p>
          <AccordionGroup
            title="Validation checks"
            openId={open}
            onOpenChange={(id) => change(isSection(id) ? id : null)}
            mountClosed={false}
            items={sections.map(({ id, icon, label, caption, content }) => ({
              id,
              dataAttrs: {
                'data-deeplink-id': `validation-${id}`,
                'data-workshop-target': `section-validation-${id}`,
              },
              title: (
                <span className="flex min-w-0 flex-1 items-center gap-2.5">
                  <span className="shrink-0 text-primary">{icon}</span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="break-words">{label}</span>
                    <span className="type-small whitespace-normal break-words font-normal text-muted-foreground">
                      {caption}
                    </span>
                  </span>
                </span>
              ),
              content: <div className="min-w-0 max-w-full">{content}</div>,
            }))}
          />
        </div>
      }
    />
  )
}
