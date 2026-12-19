// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Mapping between Learn module slugs (`manifest.id`) and companion explainer
 * videos published on the PQC Today YouTube channel.
 *
 * Not every Learn module has a video yet; modules omitted from `MODULE_VIDEOS`
 * simply render their standard Visual posters without a Video option. As new
 * episodes are published, add an entry keyed by the module's `id` (`youtubeId`
 * and `title` are required; `durationSeconds`, `summary`, and `chapters` are
 * optional progressive enhancements).
 *
 * Keep this file pure data (no component or manifest registry imports) so
 * importing it from `ModuleVisualTab` adds negligible bundle weight.
 * `moduleVideos.test.ts` validates every entry against `MODULE_CATALOG`.
 */

export const PQCTODAY_YOUTUBE_CHANNEL_ID = 'UCw30ncUMFzwEYYbPJNGk4sw'
export const PQCTODAY_YOUTUBE_CHANNEL_URL = `https://www.youtube.com/channel/${PQCTODAY_YOUTUBE_CHANNEL_ID}`

export interface ModuleVideoChapter {
  /** Start offset in whole seconds (`0` for the opening chapter). */
  startSeconds: number
  /** Concise chapter heading matching the video's chapter markers. */
  title: string
}

export interface ModuleVideoEntry {
  /** 11-character YouTube video ID (e.g. `'UUzxr4EoMpc'` from `https://youtu.be/UUzxr4EoMpc`). */
  youtubeId: string
  /** Episode title used for the accessible iframe title and facade heading. */
  title: string
  /** Optional one-line summary shown on the click-to-play facade before loading YouTube. */
  summary?: string
  /** Optional total runtime in whole seconds (e.g. `1010` -> `'16:50'`). */
  durationSeconds?: number
  /** Optional chapter markers enabling direct chapter jump controls alongside the player. */
  chapters?: readonly ModuleVideoChapter[]
}

/**
 * Canonical module-to-video registry. Add new entries here as video coverage expands.
 */
export const MODULE_VIDEOS: Readonly<Record<string, ModuleVideoEntry>> = {
  'pki-workshop': {
    youtubeId: 'UUzxr4EoMpc',
    title: 'Digital Certificates: Why Should We Trust Them?',
    summary:
      'X.509v3 certificate anatomy, trust chains, revocation, post-quantum chain growth, and hybrid formats.',
    durationSeconds: 1010,
    chapters: [
      { startSeconds: 0, title: 'What is a digital certificate?' },
      { startSeconds: 58, title: 'Why a public key needs an issuer' },
      { startSeconds: 112, title: 'Request, approve and issue in a PKI' },
      { startSeconds: 180, title: 'Open PEM, DER and X.509v3 fields' },
      { startSeconds: 263, title: 'What the signature protects' },
      { startSeconds: 350, title: 'Trust anchors and intermediate chains' },
      { startSeconds: 418, title: 'Purpose, key possession and access' },
      { startSeconds: 486, title: 'Expiration, renewal and key rotation' },
      { startSeconds: 530, title: 'Revocation · CRLs and OCSP' },
      { startSeconds: 598, title: 'Post-quantum certificate and chain growth' },
      { startSeconds: 660, title: 'Long-lived roots and 2030–2035 deadlines' },
      { startSeconds: 732, title: 'ML-DSA, SLH-DSA and cross-algorithm chains' },
      { startSeconds: 810, title: 'Hybrid and PQC certificate formats' },
      { startSeconds: 881, title: 'Try Steps 1 to 8 in the PKI Workshop' },
    ],
  },
  'merkle-tree-certs': {
    youtubeId: 'NGETAbMRHiw',
    title: 'Merkle Tree Certificates: Can We Send Less in TLS?',
    summary:
      'Batching certificate signatures into SHA-256 Merkle inclusion proofs, landmark sync savings, and public vs private PKI trade-offs.',
    durationSeconds: 870,
    chapters: [
      { startSeconds: 0, title: 'Can we send less?' },
      { startSeconds: 58, title: 'One root for many sites' },
      { startSeconds: 114, title: 'Hash one entry with SHA-256' },
      { startSeconds: 177, title: 'Build the four-leaf tree' },
      { startSeconds: 237, title: 'Verify an inclusion proof' },
      { startSeconds: 298, title: 'Tamper with the key or the proof' },
      { startSeconds: 347, title: 'Uneven trees, checkpoints and Step 5 · Issuance Log' },
      { startSeconds: 449, title: 'Traditional versus standalone byte budget' },
      { startSeconds: 547, title: 'Pre-synced landmarks cut handshake bytes 56%' },
      { startSeconds: 593, title: 'Operations, ecosystems and three visitors' },
      { startSeconds: 694, title: 'When classical signatures are already small' },
      { startSeconds: 739, title: 'Public Web PKI versus enterprise private PKI' },
      { startSeconds: 801, title: 'Try all five steps in the workshop' },
    ],
  },
  cbom: {
    youtubeId: '5ymCizIrWBY',
    title: 'Cryptography Bill of Materials: Finding Every Key and Algorithm',
    summary:
      'Layered crypto discovery across twelve assets, CycloneDX 1.7 vs SPDX 3.0.1, policy-as-code verification, and SPKI key correlation.',
    durationSeconds: 1090,
    chapters: [
      { startSeconds: 0, title: "Why can't our SBOM answer this?" },
      { startSeconds: 80, title: 'Deadlines and the four-field shortcut' },
      { startSeconds: 199, title: 'Untracked cryptography and five layers' },
      { startSeconds: 281, title: 'Step 1 · Map coverage across twelve assets' },
      { startSeconds: 412, title: 'Reconcile a signing dependency' },
      { startSeconds: 465, title: 'Step 2 · CycloneDX 1.7 versus SPDX 3.0.1' },
      { startSeconds: 574, title: 'Normalize six naming layers before policy' },
      { startSeconds: 687, title: 'Step 3 · Policy-as-Code Verify and denominators' },
      { startSeconds: 772, title: 'Step 4 · Correlate public keys by SPKI' },
      { startSeconds: 887, title: 'Digests, symmetric KCVs, attestation and governance' },
    ],
  },
}

/** Look up a module's companion video entry, or `undefined` when the module has no video yet. */
export function getModuleVideo(moduleId: string): ModuleVideoEntry | undefined {
  return Object.prototype.hasOwnProperty.call(MODULE_VIDEOS, moduleId)
    ? MODULE_VIDEOS[moduleId] // eslint-disable-line security/detect-object-injection
    : undefined
}

/** Whether a Learn module has an associated explainer video in `MODULE_VIDEOS`. */
export function hasModuleVideo(moduleId: string): boolean {
  return getModuleVideo(moduleId) !== undefined
}

/** Format whole seconds as `MM:SS` (or `H:MM:SS` for videos >= 1 hour). */
export function formatVideoTimestamp(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(clamped / 3600)
  const minutes = Math.floor((clamped % 3600) / 60)
  const seconds = clamped % 60
  const pad2 = (n: number) => String(n).padStart(2, '0')
  return hours > 0
    ? `${hours}:${pad2(minutes)}:${pad2(seconds)}`
    : `${pad2(minutes)}:${pad2(seconds)}`
}

/** Build the privacy-enhanced `youtube-nocookie.com` embed URL for an 11-char video ID. */
export function youtubeEmbedUrl(
  youtubeId: string,
  options: { autoplay?: boolean; startSeconds?: number } = {}
): string {
  const params = new URLSearchParams({ rel: '0' })
  if (options.autoplay) params.set('autoplay', '1')
  if (options.startSeconds && options.startSeconds > 0) {
    params.set('start', String(Math.floor(options.startSeconds)))
  }
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?${params.toString()}`
}

/** Build the external `youtu.be` watch link (optionally anchored at `startSeconds`). */
export function youtubeWatchUrl(youtubeId: string, startSeconds = 0): string {
  const start = Math.floor(startSeconds)
  const base = `https://youtu.be/${encodeURIComponent(youtubeId)}`
  return start > 0 ? `${base}?t=${start}` : base
}
