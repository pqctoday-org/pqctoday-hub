// SPDX-License-Identifier: AGPL-3.0-only
import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

/**
 * The open document of a reference page lives in the address (`?id=<tag>`), so the address can be
 * copied, a link followed on the same page opens its document, and closing leaves no `?id` behind.
 *
 * With the page's tag `prefix` ("AI:"), the Hub's common record key `?open=` works too, and a bare
 * document id is read as that page's tag: `?open=AI-0054` opens `AI:AI-0054`.
 */
export function useOpenDocumentParam(prefix = ''): [string | null, (tag: string | null) => void] {
  const [params, setParams] = useSearchParams()
  const named = ((prefix && params.get('open')) || params.get('id'))?.trim() || null
  const openTag = named && prefix && !named.startsWith(prefix) ? `${prefix}${named}` : named
  const setOpenTag = useCallback(
    (tag: string | null) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          if (prefix) next.delete('open')
          if (tag) next.set('id', tag)
          else next.delete('id')
          return next
        },
        // replace on close: Back leaves the page, it does not reopen the document.
        { replace: tag === null }
      )
    },
    [setParams, prefix]
  )
  return [openTag, setOpenTag]
}
