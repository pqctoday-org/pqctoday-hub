// SPDX-License-Identifier: AGPL-3.0-only
//
// The 11 dependency-category headings SbomSection.tsx renders on the
// desktop About page's SBOM accordion. Extracted (2026-08-24 audit R3.6) —
// these previously existed ONLY as inline JSX text in that file, with no
// exportable source. SbomSection.tsx now renders this array by index, in the
// same order its accordion already uses.
export const SBOM_CATEGORIES = [
  'UI Frameworks & Libraries',
  'Utilities',
  'Cryptography & PQC',
  'Rust WASM Bindings',
  'Rust Crypto Crates',
  'Search Embeddings',
  'State Management',
  'Analytics',
  'Notifications',
  'Build & Development',
  'Testing',
] as const
