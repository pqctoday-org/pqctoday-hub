// SPDX-License-Identifier: AGPL-3.0-only
import { useLocation } from 'react-router'
import { useEmbedInit } from '../embeddedLearnContext'

/** Reads the deep-link target from either `#section-id` or `?section=`. */
export const useDeepLinkTarget = (): string => {
  const location = useLocation()
  const { initialSection } = useEmbedInit()
  if (initialSection) return initialSection
  const fromHash = location.hash.replace(/^#/, '')
  if (fromHash) return decodeURIComponent(fromHash)
  return new URLSearchParams(location.search).get('section') ?? ''
}
