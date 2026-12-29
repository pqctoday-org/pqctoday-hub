// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import { routeNeedsCrossOriginIsolation } from '@/utils/crossOriginIsolation'
import {
  MODULE_VIDEOS,
  PQCTODAY_YOUTUBE_CHANNEL_URL,
  formatVideoTimestamp,
  getModuleVideo,
  hasModuleVideo,
  youtubeEmbedUrl,
  youtubeWatchUrl,
} from './moduleVideos'

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/

describe('moduleVideos registry', () => {
  it('maps every entry to an active Learn module with a valid unique 11-char YouTube ID', () => {
    const entries = Object.entries(MODULE_VIDEOS)
    expect(entries.length).toBeGreaterThanOrEqual(3)

    const seenVideoIds = new Set<string>()
    for (const [moduleId, entry] of entries) {
      expect(
        Object.prototype.hasOwnProperty.call(MODULE_CATALOG, moduleId),
        `Unknown moduleId "${moduleId}" in MODULE_VIDEOS`
      ).toBe(true)
      expect(moduleId).not.toBe('quiz')
      // A lesson that needs SharedArrayBuffer cannot embed the player: its video opens on YouTube.
      expect(
        Boolean(entry.opensOnYouTube),
        `${moduleId} must open on YouTube exactly when its route needs isolation`
      ).toBe(routeNeedsCrossOriginIsolation(`/learn/${moduleId}`))
      expect(entry.youtubeId, `${moduleId} youtubeId`).toMatch(YOUTUBE_ID_RE)
      expect(seenVideoIds.has(entry.youtubeId), `Duplicate youtubeId "${entry.youtubeId}"`).toBe(
        false
      )
      seenVideoIds.add(entry.youtubeId)
      expect(entry.title.trim().length, `${moduleId} title`).toBeGreaterThanOrEqual(3) // "PKI" is a lesson name

      if (entry.durationSeconds !== undefined) {
        expect(Number.isInteger(entry.durationSeconds), `${moduleId} duration integer`).toBe(true)
        expect(entry.durationSeconds, `${moduleId} duration > 0`).toBeGreaterThan(0)
      }

      if (entry.chapters !== undefined) {
        expect(entry.chapters.length, `${moduleId} chapters non-empty`).toBeGreaterThan(0)
        expect(entry.chapters[0]?.startSeconds, `${moduleId} first chapter starts at 0`).toBe(0)
        let prev = -1
        for (const ch of entry.chapters) {
          expect(Number.isInteger(ch.startSeconds), `${moduleId} chapter int`).toBe(true)
          expect(ch.startSeconds, `${moduleId} chapter strictly increasing`).toBeGreaterThan(prev)
          if (entry.durationSeconds !== undefined) {
            expect(ch.startSeconds, `${moduleId} chapter < duration`).toBeLessThan(
              entry.durationSeconds
            )
          }
          expect(ch.title.trim().length, `${moduleId} chapter title`).toBeGreaterThan(0)
          prev = ch.startSeconds
        }
      }
    }
  })

  it('has a video for every active lesson, and returns undefined for anything else', () => {
    const lessons = Object.keys(MODULE_CATALOG).filter((id) => id !== 'quiz')
    // The telecom lesson (4.260) was released before its video (owner decision, 29 Dec 2026).
    // Remove this exception when the video is added; the next check fails until you do.
    const VIDEO_FOLLOWS_LATER = ['telecom-pqc']
    expect(lessons.filter((id) => !hasModuleVideo(id))).toEqual(VIDEO_FOLLOWS_LATER)

    expect(hasModuleVideo('no-such-lesson')).toBe(false)
    expect(getModuleVideo('no-such-lesson')).toBeUndefined()
    expect(getModuleVideo('__proto__')).toBeUndefined()
    expect(PQCTODAY_YOUTUBE_CHANNEL_URL).toBe(
      'https://www.youtube.com/channel/UCw30ncUMFzwEYYbPJNGk4sw'
    )
  })

  it('formats timestamps and builds privacy-enhanced youtube-nocookie embed and watch URLs', () => {
    expect(formatVideoTimestamp(0)).toBe('00:00')
    expect(formatVideoTimestamp(58)).toBe('00:58')
    expect(formatVideoTimestamp(1010)).toBe('16:50')
    expect(formatVideoTimestamp(3665)).toBe('1:01:05')

    expect(youtubeEmbedUrl('UUzxr4EoMpc')).toBe(
      'https://www.youtube-nocookie.com/embed/UUzxr4EoMpc?rel=0'
    )
    expect(youtubeEmbedUrl('UUzxr4EoMpc', { autoplay: true, startSeconds: 180 })).toBe(
      'https://www.youtube-nocookie.com/embed/UUzxr4EoMpc?rel=0&autoplay=1&start=180'
    )
    expect(youtubeWatchUrl('UUzxr4EoMpc')).toBe('https://youtu.be/UUzxr4EoMpc')
    expect(youtubeWatchUrl('UUzxr4EoMpc', 180)).toBe('https://youtu.be/UUzxr4EoMpc?t=180')
  })
})
