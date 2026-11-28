// SPDX-License-Identifier: AGPL-3.0-only
import type { ExecutiveDocument } from './types'

interface ArtifactScopeMarker {
  __artifactScope?: unknown
}

/** Stamp a scope onto an `inputs` blob before saving it. */
export function scopedArtifactInputs<T extends object>(
  scope: string,
  inputs: T
): T & { __artifactScope: string } {
  return { ...inputs, __artifactScope: scope }
}

export function artifactScopeOf(inputs: unknown): string | undefined {
  if (typeof inputs !== 'object' || inputs === null) return undefined
  const marker = (inputs as ArtifactScopeMarker).__artifactScope
  return typeof marker === 'string' ? marker : undefined
}

/** The same identity governs a local save and a two-device progress merge. */
export function executiveDocumentKey(
  doc: Pick<ExecutiveDocument, 'moduleId' | 'type' | 'inputs'>
): string {
  return JSON.stringify([doc.moduleId, doc.type, artifactScopeOf(doc.inputs) ?? null])
}
