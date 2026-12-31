// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Learn > Role map (UX handoff 6.6, design note section 8), one list page. The role's modules are
 * computed from the lessons data file and never stored: the ten most role-specific lessons in the
 * learning order, the rest after them (25 at a time), and the same lessons by stage and by NICE
 * area, each linking to the Learn filters. Industry and region change emphasis, never hide a
 * branch. Nothing is hidden.
 *
 *   header and tabs     the Learn page's (`frame`)
 *   notice band         "Viewing the path for ..." with the way back, when a role is previewed
 *   At a glance         modules on the path, done, to go, how much of it
 *   main                Your path: the modules in learning order, Start here marked
 *   closed sections     By stage and NICE area, Your profile (role, industry, region, level),
 *                       Belt, phases and recent events
 */
import { useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import {
  Chip,
  ListPage,
  NoticeLine,
  RecordList,
  RoleButton,
  StatTiles,
  roleButtonClass,
  type ShapeSection,
} from '@/components/grammar'
import { HistoryPanel } from '@/components/RightPanel/HistoryPanel'
import { RoleSwitchDialog, roleLabel } from './RoleSwitch'
import { usePersonaStore, type Region } from '@/store/usePersonaStore'
import { useIsDone } from '@/hooks/useJourney'
import { allOnPath, rolePathForPersona, workRoleTitle } from '@/services/journey/rolePaths'
import { resolvePreviewRole } from '@/services/journey/previewRole'
import { startHere, startStageForLevel } from '@/services/journey/levels'
import { STAGES, type TreeLesson } from '@/services/journey/lessons'
import { NICE_COMPETENCY_AREAS, type NiceProficiencyTier } from '@/data/niceFramework'

const REGION_WORD: Record<Region, string> = {
  americas: 'Americas',
  eu: 'EU',
  mena: 'Middle East and Africa',
  apac: 'Asia-Pacific',
  global: 'Global',
}

const TIER_WORD: Record<NiceProficiencyTier, string> = {
  awareness: 'Awareness',
  practitioner: 'Practitioner',
  expert: 'Expert',
}

/** The slots of the list page the Learn page hands down; absent when the view is shown on its own. */
export interface RoleMapFrame {
  header?: ReactNode
  tabs?: ReactNode
}

export function RoleMapView({ frame }: { frame?: RoleMapFrame } = {}) {
  const navigate = useNavigate()
  const persona = usePersonaStore((s) => s.selectedPersona)
  const level = usePersonaStore((s) => s.experienceLevel)
  const tier = usePersonaStore((s) => s.niceTier)
  const region = usePersonaStore((s) => s.selectedRegion)
  const industry = usePersonaStore((s) => s.selectedIndustry)
  const isDone = useIsDone()
  const [switchOpen, setSwitchOpen] = useState(false)

  const [params, setParams] = useSearchParams()
  // ?role=<persona or work-role id>: look at that role's path without switching the learner's own role.
  const preview = useMemo(() => resolvePreviewRole(params.get('role')), [params])
  const path = useMemo(() => preview?.path ?? rolePathForPersona(persona), [preview, persona])
  const everything = useMemo(() => (path ? allOnPath(path) : []), [path])
  const here = path ? startHere(path.parts, level, isDone) : null
  // A level is set only while no role is chosen; without one, the start is the next module not done.
  const fromLevel = level !== null && here !== null && here.stage >= startStageForLevel(level)

  const byStage = useMemo(
    () =>
      STAGES.map(({ stage, name }) => {
        const inStage = everything.filter((l) => l.stage === stage)
        return {
          stage,
          name,
          total: inStage.length,
          done: inStage.filter((l) => isDone(l.lmId)).length,
        }
      }).filter((s) => s.total > 0),
    [everything, isDone]
  )
  const byArea = useMemo(() => {
    const areas = new Map<string, { id: string; title: string; total: number; done: number }>()
    for (const l of everything) {
      for (const id of l.niceCompetencyAreas) {
        const area = areas.get(id) ?? {
          id,
          title: NICE_COMPETENCY_AREAS[id].title,
          total: 0,
          done: 0,
        }
        area.total += 1
        if (isDone(l.lmId)) area.done += 1
        areas.set(id, area)
      }
    }
    return [...areas.values()].sort((a, b) => b.total - a.total || a.title.localeCompare(b.title))
  }, [everything, isDone])

  const allLessons: TreeLesson[] = path ? [...path.parts, ...path.more] : []
  const doneAll = allLessons.filter((l) => isDone(l.lmId)).length
  const niceRoleName = path?.roleId ? workRoleTitle(path.roleId) : null
  const heading = path
    ? `${
        path.kind === 'common-ground'
          ? 'The common-ground lessons'
          : preview
            ? `Path for ${preview.label}`
            : niceRoleName
              ? `NICE role · ${niceRoleName}`
              : 'Your path'
      } · ${doneAll} of ${allLessons.length} done`
    : 'Your path'

  const notice = preview ? (
    <div data-notice data-testid="role-preview">
      <NoticeLine
        text={
          <>
            Viewing the path for {preview.label}. <span>This does not change your own role.</span>
          </>
        }
        actions={
          <RoleButton
            emphasis="secondary"
            dense
            onClick={() =>
              setParams(
                (p) => {
                  const next = new URLSearchParams(p)
                  next.delete('role')
                  next.set('jview', 'role-map')
                  return next
                },
                { replace: true }
              )
            }
          >
            {persona ? `Back to my role (${roleLabel(persona)})` : 'Back to Your journey'}
          </RoleButton>
        }
      />
    </div>
  ) : undefined

  const lessonRow = (l: TreeLesson) => ({
    tag: l.id,
    title: l.title,
    before: <Chip family="category" word="Module" />,
    meta: [`Stage ${l.stage} · ${l.durationMin} min`],
    chips: (
      <>
        {l.lmId === here?.lmId && <Chip family="category" word="Start here" />}
        {isDone(l.lmId) && <Chip family="category" word="Done" />}
      </>
    ),
  })

  const sections: ShapeSection[] = []
  if (path) {
    sections.push({
      id: 'by-stage-and-area',
      title: 'By stage and NICE area',
      summary: 'The same modules by stage and by competency area, each opening All modules',
      count: byStage.length + byArea.length,
      content: (
        <div className="flex flex-col gap-4">
          <section aria-label="Your path by stage" className="flex flex-col gap-2">
            <h3 className="type-eyebrow">By stage</h3>
            <ul className="flex flex-wrap gap-2">
              {byStage.map((st) => (
                <li key={st.stage}>
                  <Link
                    to={`/learn?stage=${st.stage}`}
                    className={roleButtonClass('secondary')}
                    aria-label={`Stage ${st.stage}, ${st.name}: ${st.done} of ${st.total} of your modules done. Open the stage in All modules`}
                  >
                    Stage {st.stage} · {st.name} · {st.done}/{st.total}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section aria-label="Your path by NICE area" className="flex flex-col gap-2">
            <h3 className="type-eyebrow">By NICE area</h3>
            <ul className="flex flex-wrap gap-2">
              {byArea.map((a) => (
                <li key={a.id}>
                  <Link
                    to={`/learn?area=${a.id}`}
                    className={roleButtonClass('secondary')}
                    aria-label={`${a.title}: ${a.done} of ${a.total} of your modules done. Open the area in All modules`}
                  >
                    {a.title} · {a.done}/{a.total}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ),
    })
  }
  sections.push({
    id: 'profile',
    title: 'Your profile',
    summary:
      'Role, industry, region and level. Industry and region change emphasis, never hide a branch',
    content: (
      <div className="flex flex-col gap-3" data-testid="role-summary">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-1 type-small sm:grid-cols-4">
          <div>
            <dt className="font-bold text-heading">Role</dt>
            <dd>{persona ? roleLabel(persona) : 'Not chosen'}</dd>
          </div>
          <div>
            <dt className="font-bold text-heading">Industry</dt>
            <dd>{industry ?? 'Not set'}</dd>
          </div>
          <div>
            <dt className="font-bold text-heading">Region</dt>
            <dd>{region ? REGION_WORD[region] : 'Not set'}</dd>
          </div>
          <div>
            <dt className="font-bold text-heading">Level</dt>
            <dd>{persona ? TIER_WORD[tier] : 'Not set'}</dd>
          </div>
        </dl>
        <p className="type-small text-muted-foreground">
          Everything mapped to your role. Industry and region change emphasis, never hide a branch.
        </p>
        <div>
          <RoleButton emphasis="secondary" onClick={() => setSwitchOpen(true)}>
            {persona ? 'Change role' : 'Choose a role'}
          </RoleButton>
        </div>
      </div>
    ),
  })
  sections.push({
    id: 'belt-and-phases',
    title: 'Belt, phases and recent events',
    summary: 'Your belt score, journey phases and recent events, kept on this device',
    content: (
      <div data-mount="belt-score">
        <section aria-label="Your progress">
          <HistoryPanel />
        </section>
      </div>
    ),
  })

  return (
    <div data-testid="role-map">
      <ListPage
        header={frame?.header}
        notice={notice}
        tabs={frame?.tabs}
        tiles={
          path ? (
            <StatTiles
              title="At a glance"
              hideTitle={false}
              aside={niceRoleName ? `NICE work role: ${niceRoleName}` : 'modules for this role'}
              tiles={[
                {
                  id: 'total',
                  label: niceRoleName ? 'NICE role modules' : 'modules on this path',
                  value: String(allLessons.length),
                },
                { id: 'done', label: 'done', value: String(doneAll) },
                {
                  id: 'togo',
                  label: 'to go',
                  value: String(Math.max(0, allLessons.length - doneAll)),
                },
                {
                  id: 'pct',
                  label: 'of this path',
                  value: `${allLessons.length ? Math.round((doneAll / allLessons.length) * 100) : 0}%`,
                },
              ]}
            />
          ) : undefined
        }
        main={
          !path ? (
            <p className="type-body" data-testid="role-map-empty">
              Choose a role to see its path. Nothing is hidden without one: every module is in All
              modules.
            </p>
          ) : (
            <>
              <RecordList
                title={heading}
                aside={
                  <>
                    {path.lengthStatement ? (
                      <span data-testid="path-length">{path.lengthStatement}</span>
                    ) : (
                      'in learning order'
                    )}
                  </>
                }
                description={
                  here ? (
                    <span>
                      Start here:{' '}
                      <Link
                        to={`/learn/${here.id}`}
                        state={{ journeyOrigin: 'journey' }}
                        className="text-primary-legible underline"
                      >
                        {here.title}
                      </Link>{' '}
                      (stage {here.stage},{' '}
                      {fromLevel ? 'from your level' : 'your next unfinished module'}).
                    </span>
                  ) : undefined
                }
                rows={allLessons}
                pageSize={25}
                emptyThing="modules on this path"
                toRow={lessonRow}
                onOpen={(id) => navigate(`/learn/${id}`, { state: { journeyOrigin: 'journey' } })}
              />
              {path && path.outside.length > 0 && (
                <ul className="flex flex-col gap-1">
                  {path.outside.map((o) => (
                    <li key={o.id} className="type-small">
                      <Link
                        to={o.to}
                        className="font-bold text-primary-legible underline underline-offset-4"
                      >
                        {o.title}
                      </Link>{' '}
                      <span className="text-muted-foreground">
                        · Practice quiz, outside the learning order
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )
        }
        sections={sections}
      />
      <RoleSwitchDialog open={switchOpen} onClose={() => setSwitchOpen(false)} />
    </div>
  )
}
