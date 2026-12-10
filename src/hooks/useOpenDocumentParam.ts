// SPDX-License-Identifier: AGPL-3.0-only
import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

/**
 * The open document of a reference page lives in the address (`?id=<tag>`), so the address can be
 * copied, a link followed on the same page opens its document, and closing leaves no `?id` behind.
 */
export function useOpenDocumentParam(): [string | null, (tag: string | null) => void] {
  const [params, setParams] = useSearchParams()
  const openTag = params.get('id')
  const setOpenTag = useCallback(
    (tag: string | null) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          if (tag) next.set('id', tag)
          else next.delete('id')
          return next
        },
        // replace on close: Back leaves the page, it does not reopen the document.
        { replace: tag === null }
      )
    },
    [setParams]
  )
  return [openTag, setOpenTag]
}
