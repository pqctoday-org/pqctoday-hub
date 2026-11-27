// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useState } from 'react'
import {
  loadKnowledgeReader,
  loadedKnowledgeReader,
  type KnowledgeReader,
} from '@/services/knowledge/knowledgeReader'

/**
 * The Hub's knowledge file, once it has loaded; null until then or if it does not load. The file is
 * shared with the rest of the page, so this adds no second download. A screen that reads it shows
 * its own content first and adds what the file knows (a record's type) when it arrives.
 */
export function useLoadedKnowledgeReader(): KnowledgeReader | null {
  const [reader, setReader] = useState<KnowledgeReader | null>(loadedKnowledgeReader)
  useEffect(() => {
    let live = true
    loadKnowledgeReader()
      .then((r) => live && setReader(r))
      .catch(() => undefined)
    return () => {
      live = false
    }
  }, [])
  return reader
}
