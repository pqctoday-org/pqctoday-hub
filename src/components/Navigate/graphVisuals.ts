// SPDX-License-Identifier: AGPL-3.0-only
/** Shared category metadata for /navigate — kept in one place so ForceClusterView (3D colors) and NavigateDetailPanel (dots/labels) can't drift apart. */
import type { ForceClusterNodeType } from '@/data/forceClusterGraph'
import { GRAPH_SERIES_TOKENS, type ChartTokenSpec } from '@/components/grammar'

export const NODE_TYPES: ForceClusterNodeType[] = [
  'certbody',
  'standard',
  'compliance',
  'governance',
  'mechanism',
  'protocol',
  'threat',
  'industry',
  'usecase',
  'product',
  'vendor',
  'certification',
  'timeline',
  'module',
  'tool',
  'glossary',
  'leader',
  'patent',
]

/** Default enabled categories on initial load: all 17 base categories; Patents lazy-load on toggle or search. */
export const DEFAULT_ENABLED_TYPES: ForceClusterNodeType[] = NODE_TYPES.filter(
  (t) => t !== 'patent'
)

export const GRAPH_TOKEN: Record<ForceClusterNodeType, ChartTokenSpec> = GRAPH_SERIES_TOKENS

export const TYPE_LABEL: Record<ForceClusterNodeType, string> = {
  certbody: 'Trusted source',
  standard: 'Standard',
  compliance: 'Compliance',
  governance: 'Governance',
  mechanism: 'Crypto mechanism',
  protocol: 'Protocol',
  threat: 'Threat & attack',
  industry: 'Industry',
  usecase: 'Use case',
  product: 'Product',
  vendor: 'Vendor',
  certification: 'Certification',
  timeline: 'Timeline',
  module: 'Learn module',
  tool: 'Tool & lab',
  glossary: 'Glossary',
  leader: 'Community',
  patent: 'Patent',
}
