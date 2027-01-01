// SPDX-License-Identifier: AGPL-3.0-only
import { canonicalThreatIndustry } from '@/data/threatRowRules'

export type ItemStatus = 'New' | 'Updated' | undefined

/** Fields that hold no content of the record: its tree, its mark, our ordering and working notes. */
const NOT_CONTENT: ReadonlySet<string> = new Set([
  'children',
  'status',
  'emphasisPersonas',
  'dataQualityNotes',
  'data_quality_notes',
])

/** A value with every sector under its current name, alone, in an array or in a ';' list. */
function withCurrentSectorNames(value: unknown): unknown {
  if (typeof value === 'string')
    return value
      .split(';')
      .map((part) => {
        const name = part.trim()
        const current = canonicalThreatIndustry(name)
        return current === name ? part : part.replace(name, current)
      })
      .join(';')
  if (Array.isArray(value)) return value.map(withCurrentSectorNames)
  return value
}

const comparable = (value: unknown): string | undefined =>
  JSON.stringify(withCurrentSectorNames(value))

/** The content fields of a record that differ from its previous version, in the record's own order. */
export function changedFields<T extends object>(
  current: T,
  previous: T,
  idField: keyof T
): string[] {
  const before = previous as Record<string, unknown>
  return Object.entries(current)
    .filter(
      ([key, value]) =>
        key !== idField &&
        !NOT_CONTENT.has(key) &&
        // eslint-disable-next-line security/detect-object-injection -- a key of the record itself
        comparable(value) !== comparable(before[key])
    )
    .map(([key]) => key)
}

/**
 * Compares two arrays of objects to identify new and updated items.
 *
 * "Updated" means that what the record says to a reader changed. Two changes do not count: our own
 * working notes, and a sector that only got a new name (old and new names are read through the one
 * shared sector list first).
 *
 * @param currentItems The latest list of items
 * @param previousItems The previous list of items
 * @param idField The field name to use as a unique identifier (e.g., 'id', 'name', 'referenceId')
 * @returns A Map where the key is the item ID and the value is the status ('New' | 'Updated')
 */
export function compareDatasets<T extends object>(
  currentItems: T[],
  previousItems: T[],
  idField: keyof T
): Map<string, ItemStatus> {
  const statusMap = new Map<string, ItemStatus>()
  const previousMap = new Map<string, T>()

  // Index previous items for O(1) lookup
  previousItems.forEach((item) => {
    // eslint-disable-next-line security/detect-object-injection
    const id = String(item[idField])
    previousMap.set(id, item)
  })

  currentItems.forEach((currentItem) => {
    // eslint-disable-next-line security/detect-object-injection
    const id = String(currentItem[idField])
    const previousItem = previousMap.get(id)

    if (!previousItem) {
      // ID doesn't exist in previous dataset -> New
      statusMap.set(id, 'New')
    } else {
      if (changedFields(currentItem, previousItem, idField).length > 0) {
        statusMap.set(id, 'Updated')
      }
    }
  })

  return statusMap
}
