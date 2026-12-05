// SPDX-License-Identifier: AGPL-3.0-only
/** Shared category metadata for /navigate — kept in one place so ForceClusterView (3D colors) and NavigateDetailPanel (dots/labels) can't drift apart. */
import type { ForceClusterNodeType } from '@/data/forceClusterGraph'
import { GRAPH_SERIES_TOKENS, type ChartTokenSpec } from '@/components/grammar'

export const NODE_TYPES: ForceClusterNodeType[] = [
  'certbody',
  'mechanism',
  'industry',
  'usecase',
  'compliance',
  'standard',
  'glossary',
  'product',
  'protocol',
  'patent',
  'leader',
  'vendor',
]

export const GRAPH_TOKEN: Record<ForceClusterNodeType, ChartTokenSpec> = GRAPH_SERIES_TOKENS

export const TYPE_LABEL: Record<ForceClusterNodeType, string> = {
  certbody: 'Trusted source',
  mechanism: 'Crypto mechanism',
  industry: 'Industry',
  usecase: 'Use case',
  compliance: 'Compliance',
  standard: 'Standard',
  glossary: 'Glossary',
  product: 'Product',
  protocol: 'Protocol',
  patent: 'Patent',
  leader: 'Community',
  vendor: 'Vendor',
}
