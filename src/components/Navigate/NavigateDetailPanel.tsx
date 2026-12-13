// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ExternalLink, X } from 'lucide-react'
import { Link } from 'react-router'
import { Chip, Expander, RoleButton, verbLabel } from '@/components/grammar'
import {
  isSymmetricRel,
  relHeading,
  type ForceClusterEdge,
  type ForceClusterEdgeBasis,
  type ForceClusterNode,
  type ForceClusterNodeType,
} from '@/data/forceClusterGraph'
import { getEntityProfile, type EntityProfile } from '@/services/knowledge/knowledgeProfiles'
import { GRAPH_TOKEN, TYPE_LABEL } from './graphVisuals'

function TypeDot({ type }: { type: ForceClusterNodeType }) {
  // eslint-disable-next-line security/detect-object-injection -- type is drawn from the typed ForceClusterNodeType union, not user input
  const varName = GRAPH_TOKEN[type].varName
  return (
    <span
      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
      style={{ backgroundColor: `hsl(var(${varName}))` }}
      aria-hidden="true"
    />
  )
}

interface Connection {
  edge: ForceClusterEdge
  node: ForceClusterNode
  direction: 'outgoing' | 'incoming'
}

interface NavigateDetailPanelProps {
  node: ForceClusterNode
  connections: Connection[]
  onSelectNode: (nodeId: string) => void
  /** Spotlights node.type as a whole category — same zoom + hide-the-rest a category's 3D label click does, but (unlike that click) leaves this node's own panel open, since it's always inside the category it names. */
  onSelectCategory?: (type: ForceClusterNodeType) => void
  /** Spotlights node.type + node.sub — same as onSelectCategory, one level deeper. */
  onSelectSub?: (type: ForceClusterNodeType, sub: string) => void
  onClose: () => void
  listView?: boolean
}

const CONNECTIONS_PER_GROUP_CAP = 6

// A trusted-source node's links to products (either legacy `references` or canonical `sourced_from`)
// come from each product's own catalogue entry naming the source, not from the source validating
// the product. Those products get their own group so the heading says that and the note under it
// says a link is not a validation.
const PRODUCTS_CITING_SOURCE_KEY = 'outgoing:products-citing-source'
const PRODUCTS_CITING_SOURCE_HEADING = 'Products whose catalogue entry cites this source'
const LINK_IS_NOT_VALIDATION = 'A link records a reference in the dataset, not a validation.'

// Provenance badges for links that are not plain declared field citations.
const BASIS_BADGE: Record<ForceClusterEdgeBasis, { label: string; note: string }> = {
  'name-match': {
    label: 'name match',
    note: 'Name match: found because one record’s text uses the other’s name, not because it cites it. Open both records to confirm they are about the same thing.',
  },
  'family-match': {
    label: 'family match',
    note: 'Family match: the source names an algorithm family, so the link goes to every parameter set of it. Check the source for which parameter sets it actually uses.',
  },
  title: {
    label: 'title match',
    note: 'Title match: matched by document title rather than an explicit identifier. Open both records to confirm the relationship.',
  },
  reviewed: {
    label: 'reviewed',
    note: 'Reviewed: relationship checked against published standards crosswalks (such as NIST IR 8477).',
  },
}

function isProductsCitingSource(node: ForceClusterNode, c: Connection): boolean {
  if (node.type !== 'certbody' || c.node.type !== 'product') return false
  return (
    (c.direction === 'outgoing' && c.edge.rel === 'references') ||
    (c.direction === 'incoming' && c.edge.rel === 'sourced_from')
  )
}

export function NavigateDetailPanel({
  node,
  connections,
  onSelectNode,
  onSelectCategory,
  onSelectSub,
  onClose,
  listView = false,
}: NavigateDetailPanelProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (listView) titleRef.current?.focus()
  }, [listView, node.id])

  // Lazily load sourced entity profile (from public/data/knowledge-profiles.json) when available.
  const [loadedProfile, setLoadedProfile] = useState<{
    id: string
    profile: EntityProfile | null
  } | null>(null)
  useEffect(() => {
    let active = true
    void getEntityProfile(node.id).then((found) => {
      if (active) setLoadedProfile({ id: node.id, profile: found })
    })
    return () => {
      active = false
    }
  }, [node.id])
  const profile = loadedProfile?.id === node.id ? loadedProfile.profile : null

  const grouped = new Map<string, Connection[]>()
  for (const c of connections) {
    const key = isProductsCitingSource(node, c)
      ? PRODUCTS_CITING_SOURCE_KEY
      : `${isSymmetricRel(c.edge.rel) ? 'both' : c.direction}:${c.edge.rel}`
    const group = grouped.get(key) ?? []
    if (key.startsWith('both:') && group.some((g) => g.node.id === c.node.id)) continue
    grouped.set(key, [...group, c])
  }

  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())
  const [expandedGroupsNodeId, setExpandedGroupsNodeId] = useState(node.id)
  if (node.id !== expandedGroupsNodeId) {
    setExpandedGroupsNodeId(node.id)
    setExpandedGroups(new Set())
  }
  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const lifecycleWord: 'Draft' | 'Superseded' | 'Expired' | null =
    node.status === 'planned'
      ? 'Draft'
      : node.successor
        ? 'Superseded'
        : node.active === false || node.status === 'deprecated'
          ? 'Expired'
          : null

  const summaryText = profile?.summary || node.description

  return (
    <div
      className={
        listView
          ? 'rounded-2xl border border-border bg-card p-4'
          : 'absolute inset-x-3 bottom-3 top-3 z-20 w-auto overflow-y-auto rounded-2xl border border-border bg-card p-4 shadow-2xl sm:inset-x-auto sm:bottom-4 sm:right-4 sm:top-4 sm:w-[340px]'
      }
      role="complementary"
      aria-label={`${node.label} details`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <TypeDot type={node.type} />
          {onSelectCategory ? (
            <RoleButton emphasis="quiet" dense onClick={() => onSelectCategory(node.type)}>
              {TYPE_LABEL[node.type]}
            </RoleButton>
          ) : (
            <span className="text-xs text-muted-foreground">{TYPE_LABEL[node.type]}</span>
          )}
          {node.sub && (
            <>
              <span className="text-xs text-muted-foreground" aria-hidden="true">
                ·
              </span>
              {onSelectSub ? (
                <RoleButton emphasis="quiet" dense onClick={() => onSelectSub(node.type, node.sub)}>
                  {node.sub}
                </RoleButton>
              ) : (
                <span className="text-xs text-muted-foreground">{node.sub}</span>
              )}
            </>
          )}
        </div>
        <RoleButton emphasis="quiet" dense onClick={onClose}>
          <X size={16} aria-hidden="true" />
          {verbLabel('close')}
        </RoleButton>
      </div>

      <h2 ref={titleRef} tabIndex={listView ? -1 : undefined} className="type-section-title mt-2">
        {node.label}
      </h2>

      {(lifecycleWord || node.paid) && (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {lifecycleWord && <Chip family="lifecycle" word={lifecycleWord} />}
          {node.paid && <Chip family="category" word="Paid standard" />}
        </div>
      )}

      <p className="mt-1.5 text-sm text-muted-foreground">{summaryText}</p>

      <p className="mt-2 text-xs text-muted-foreground">
        {node.degree} connection{node.degree === 1 ? '' : 's'}
        {node.verified ? ` · Verified ${node.verified}` : ''}
        {node.dimensions?.prof ? ` · ${node.dimensions.prof}` : ''}
        {node.dimensions?.geo?.length ? ` · ${node.dimensions.geo.slice(0, 2).join(', ')}` : ''}
      </p>

      {node.successor && (
        <div
          className="mt-3 rounded-lg border border-border bg-muted/40 p-2.5 text-xs"
          data-testid="navigate-successor-notice"
        >
          <p className="font-medium text-foreground">
            Replaced by{' '}
            <RoleButton
              emphasis="quiet"
              dense
              onClick={() => onSelectNode(node.successor!.toId)}
              className="inline h-auto min-h-0 px-0 py-0 align-baseline text-xs underline underline-offset-2"
            >
              {node.successor.toLabel}
            </RoleButton>
          </p>
          {node.successor.passage && (
            <p className="mt-1 leading-relaxed text-muted-foreground">{node.successor.passage}</p>
          )}
        </div>
      )}

      {profile && profile.facts.length > 0 && (
        <Expander
          compact
          open={expandedGroups.has('__profile-facts__')}
          onOpenChange={() => toggleGroup('__profile-facts__')}
          title={`At-a-glance facts · ${profile.facts.length}`}
          className="mt-3"
        >
          <ul className="space-y-1.5 pt-1 text-xs text-muted-foreground">
            {profile.facts.map((fact, idx) => (
              <li
                key={`${fact.source_id}-${idx}`}
                className="flex items-start justify-between gap-2"
              >
                <span className="leading-relaxed">{fact.text}</span>
                {fact.source_id && fact.source_id !== node.id && (
                  <RoleButton
                    emphasis="quiet"
                    dense
                    onClick={() => onSelectNode(fact.source_id)}
                    className="shrink-0 font-mono text-xs"
                    title={`Jump to ${fact.source_id}`}
                  >
                    {fact.source_id}
                  </RoleButton>
                )}
              </li>
            ))}
          </ul>
        </Expander>
      )}

      {(() => {
        const topLinks: { key: string; label: string; href: string; external: boolean }[] = []
        if (node.href) {
          topLinks.push({
            key: node.href,
            label: node.href.startsWith('http') ? 'View source' : 'Open in hub',
            href: node.href,
            external: node.href.startsWith('http'),
          })
        }
        for (const link of node.extraLinks ?? []) {
          topLinks.push({
            key: link.href,
            label: link.label,
            href: link.href,
            external: link.href.startsWith('http'),
          })
        }
        if (topLinks.length === 0) return null

        const TOP_LINKS_KEY = '__top-links__'
        const expanded = expandedGroups.has(TOP_LINKS_KEY)
        const initialLinks = topLinks.slice(0, CONNECTIONS_PER_GROUP_CAP)
        const extraLinks = topLinks.slice(CONNECTIONS_PER_GROUP_CAP)
        const renderTopLink = (link: (typeof topLinks)[number]) =>
          link.external ? (
            <a
              key={link.key}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              {link.label} <ExternalLink size={13} aria-hidden="true" />
            </a>
          ) : (
            <Link
              key={link.key}
              to={link.href}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              {link.label} <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          )

        return (
          <div className="mt-3 flex flex-col items-start gap-1.5">
            {initialLinks.map(renderTopLink)}
            {extraLinks.length > 0 && (
              <Expander
                compact
                open={expanded}
                onOpenChange={() => toggleGroup(TOP_LINKS_KEY)}
                title={expanded ? 'Show less' : `Show ${extraLinks.length} more`}
              >
                <div className="flex flex-col items-start gap-1.5 pt-1">
                  {extraLinks.map(renderTopLink)}
                </div>
              </Expander>
            )}
          </div>
        )
      })()}

      <div className="mt-4 space-y-4">
        {Array.from(grouped.entries()).map(([key, items]) => {
          const [direction, rel] = key.split(':')
          const expanded = expandedGroups.has(key)
          const initialItems = items.slice(0, CONNECTIONS_PER_GROUP_CAP)
          const extraItems = items.slice(CONNECTIONS_PER_GROUP_CAP)
          const bases = Array.from(
            new Set(items.map((c) => c.edge.basis).filter((b): b is ForceClusterEdgeBasis => !!b))
          )
          const renderItem = (c: Connection) => (
            <li key={`${c.edge.from}-${c.edge.to}-${c.edge.rel}`}>
              <RoleButton
                emphasis="quiet"
                dense
                onClick={() => onSelectNode(c.node.id)}
                className="w-full justify-start gap-2 text-left no-underline"
              >
                <TypeDot type={c.node.type} />
                <span className="truncate">{c.node.label}</span>
                {c.edge.basis && (
                  <Chip
                    family="category"
                    word={BASIS_BADGE[c.edge.basis].label}
                    className="ml-auto shrink-0"
                  />
                )}
              </RoleButton>
            </li>
          )
          return (
            <div key={key}>
              <h3 className="type-eyebrow">
                {key === PRODUCTS_CITING_SOURCE_KEY
                  ? PRODUCTS_CITING_SOURCE_HEADING
                  : relHeading(rel, direction === 'incoming' ? 'incoming' : 'outgoing')}{' '}
                · {items.length}
              </h3>
              {key === PRODUCTS_CITING_SOURCE_KEY && (
                <p className="mt-0.5 text-xs text-muted-foreground">{LINK_IS_NOT_VALIDATION}</p>
              )}
              {bases.map((basis) => (
                <p key={basis} className="mt-0.5 text-xs text-muted-foreground">
                  {/* eslint-disable-next-line security/detect-object-injection -- basis is the typed ForceClusterEdgeBasis union, not user input */}
                  {BASIS_BADGE[basis].note}
                </p>
              ))}
              <ul className="mt-1 space-y-1">{initialItems.map(renderItem)}</ul>
              {extraItems.length > 0 && (
                <Expander
                  compact
                  open={expanded}
                  onOpenChange={() => toggleGroup(key)}
                  title={expanded ? 'Show less' : `Show ${extraItems.length} more`}
                  className="mt-1"
                >
                  <ul className="space-y-1">{extraItems.map(renderItem)}</ul>
                </Expander>
              )}
            </div>
          )
        })}
        {connections.length === 0 && (
          <p className="text-sm text-muted-foreground">No connections yet.</p>
        )}
      </div>
    </div>
  )
}
