// SPDX-License-Identifier: AGPL-3.0-only
import type {
  BusinessTool,
  BusinessToolAudience,
} from '@/components/BusinessCenter/businessToolsRegistry'

/**
 * UI audience refinements for the /business/tools Audience filter and card
 * badges: tags additional architecture tools and IT Ops / DevOps tools without
 * mutating the base CSV-backed BUSINESS_TOOLS registry.
 */
const TOOL_AUDIENCE_OVERRIDES: Partial<Record<string, BusinessToolAudience>> = {
  'crypto-architecture-diagram': 'architect',
  'data-at-rest-strategy': 'architect',
  'crypto-cbom-builder': 'architect',
  'management-tools-audit': 'architect',
  'accelerated-execution-profile': 'architect',
  'infra-modernization-planner': 'ops',
  'refresh-cycle-alignment': 'ops',
  'deployment-playbook': 'ops',
  'crypto-vulnerability-watch': 'ops',
  'migration-verification': 'ops',
}

export function getEffectiveToolAudience(tool: BusinessTool): BusinessToolAudience {
  return TOOL_AUDIENCE_OVERRIDES[tool.id] ?? tool.audience ?? 'business'
}

export function filterBusinessTools(tools: BusinessTool[], params: URLSearchParams) {
  const query = params.get('q')?.trim().toLowerCase()
  const category = params.get('cat')
  const zone = params.get('zone')
  const phase = params.get('phase')
  const audience = params.get('audience')
  return tools.filter(
    (tool) =>
      (!category || tool.category === category) &&
      (!zone || zone === 'all' || tool.cswp39Zone === zone) &&
      (!phase || phase === 'all' || tool.frameworkPhase === phase) &&
      (!audience || audience === 'all' || getEffectiveToolAudience(tool) === audience) &&
      (!query ||
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.keywords.some((keyword) => keyword.toLowerCase().includes(query)) ||
        tool.category.toLowerCase().includes(query))
  )
}
