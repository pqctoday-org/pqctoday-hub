// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Published physical-resource estimates for factoring one RSA-2048 integer with
 * Shor's algorithm. Every number below is stated in the text or a table of the
 * cited paper, or printed as a figure annotation (location given per row); none is
 * measured off a plotted curve. Estimates use
 * different hardware assumptions, so a point is comparable to another only when
 * its error rate and cycle time match.
 */

export type HardwareFamily =
  'superconducting' | 'cat-qubits' | 'neutral-atoms' | 'trapped-ions' | 'other'

export const HARDWARE_LABELS: Record<HardwareFamily, string> = {
  superconducting: 'Superconducting (surface or qLDPC codes)',
  'cat-qubits': 'Cat qubits (superconducting)',
  'neutral-atoms': 'Neutral atoms',
  'trapped-ions': 'Trapped ions',
  other: 'Other or unspecified hardware',
}

export interface RsaStudy {
  id: string
  label: string
  year: number
  title: string
  url: string
  /** Library record id, when the paper is in the Library. */
  libraryId?: string
}

export const RSA_STUDIES: RsaStudy[] = [
  {
    id: 'jones-2010',
    label: 'Jones et al. (2010)',
    year: 2010,
    title: 'Layered architecture for quantum computing',
    url: 'https://arxiv.org/abs/1010.5022',
    libraryId: 'Layered-architecture-for-quantum-computing',
  },
  {
    id: 'fowler-2012',
    label: 'Fowler et al. (2012)',
    year: 2012,
    title: 'Surface codes: Towards practical large-scale quantum computation',
    url: 'https://arxiv.org/abs/1208.0928',
    libraryId: 'Surface-codes-Towards-practical-large-scale-quantum-computat',
  },
  {
    id: 'ogorman-campbell-2017',
    label: 'O’Gorman & Campbell (2017)',
    year: 2017,
    title: 'Quantum computation with realistic magic-state factories',
    url: 'https://arxiv.org/abs/1605.07197',
    libraryId: 'Quantum-computation-with-realistic-magic-state-factories',
  },
  {
    id: 'gidney-ekera-2019',
    label: 'Gidney & Ekerå (2019)',
    year: 2019,
    title: 'How to factor 2048 bit RSA integers in 8 hours using 20 million noisy qubits',
    url: 'https://arxiv.org/abs/1905.09749',
    libraryId: 'ref-gidney-factor-rsa-8h',
  },
  {
    id: 'gheorghiu-mosca-2019',
    label: 'Gheorghiu & Mosca (2019)',
    year: 2019,
    title:
      'Benchmarking the quantum cryptanalysis of symmetric, public-key and hash-based cryptographic schemes',
    url: 'https://arxiv.org/abs/1902.02332',
    libraryId: 'Benchmarking-the-quantum-cryptanalysis-of-symmetric-public-k',
  },
  {
    id: 'litinski-nickerson-2022',
    label: 'Litinski & Nickerson (2022)',
    year: 2022,
    title:
      'Active volume: An architecture for efficient fault-tolerant quantum computers with limited non-local connections',
    url: 'https://arxiv.org/abs/2211.15465',
    libraryId: 'Active-volume-An-architecture-for-efficient-fault-tolerant-q',
  },
  {
    id: 'gouzien-2023',
    label: 'Gouzien et al. (2023)',
    year: 2023,
    title:
      'Performance analysis of a repetition cat code architecture: computing 256-bit elliptic curve logarithm in 9 hours with 126 133 cat qubits',
    url: 'https://arxiv.org/abs/2302.06639',
    libraryId: 'Performance-analysis-of-a-repetition-cat-code-architecture-c',
  },
  {
    id: 'ruiz-2024',
    label: 'Ruiz et al. (2024)',
    year: 2024,
    title: 'LDPC-cat codes for low-overhead quantum computing in 2D',
    url: 'https://arxiv.org/abs/2401.09541',
    libraryId: 'LDPC-cat-codes-for-low-overhead-quantum-computing-in-2D',
  },
  {
    id: 'gidney-2025',
    label: 'Gidney (2025)',
    year: 2025,
    title: 'How to factor 2048 bit RSA integers with less than a million noisy qubits',
    url: 'https://arxiv.org/abs/2505.15917',
    libraryId: 'ref-gidney-factor-rsa',
  },
  {
    id: 'webster-2026',
    label: 'Webster et al. (2026)',
    year: 2026,
    title:
      'The Pinnacle Architecture: Reducing the cost of breaking RSA-2048 to 100 000 physical qubits using quantum LDPC codes',
    url: 'https://arxiv.org/abs/2602.11457',
    libraryId: 'ref-webster-pinnacle',
  },
  {
    id: 'cain-2026',
    label: 'Cain et al. (2026)',
    year: 2026,
    title: 'Shor’s algorithm is possible with as few as 10,000 reconfigurable atomic qubits',
    url: 'https://arxiv.org/abs/2603.28627',
    libraryId: 'arXiv-2603-28627',
  },
  {
    id: 'pappalardo-2026',
    label: 'Pappalardo et al. (2026)',
    year: 2026,
    title: 'Shor’s algorithm compiled on cat qubits: 22 593 qubits for RSA-2048 in 3.14 days',
    url: 'https://arxiv.org/abs/2610.37839',
    libraryId: 'Shor-s-algorithm-compiled-on-cat-qubits-22-593-qubits-for-RS',
  },
]

export interface RsaResourceEstimate {
  studyId: string
  /** Groups the variants one study reports under the same assumptions (dashed line). */
  series: string
  hardware: HardwareFamily
  variant: string
  physicalQubits: number
  /** Expected wall-clock time for one successful factoring, in days. */
  runtimeDays: number
  /** The runtime as the paper words it. */
  runtimeText: string
  /** True when the paper gives the count as an upper bound ("fewer than"). */
  qubitsUpperBound?: boolean
  errorRate: string
  cycleTime: string
  location: string
}

const DAY_HOURS = 24

export const RSA2048_ESTIMATES: RsaResourceEstimate[] = [
  // Pre-2019 estimates as re-stated at n = 2048 in Gidney & Ekerå (2019) Table 2 ("Historical
  // estimates of the expected costs of factoring n = 2048 bit RSA integers"), with the assumptions
  // that table lists for each row. For Fowler et al. that table lists a 1 µs cycle; the original
  // paper assumed 200 ns.
  ...(
    [
      [
        'jones-2010',
        'other',
        620_000_000,
        10,
        '10 days',
        '0.25 µs',
        'Optically controlled quantum dots, surface code',
      ],
      [
        'fowler-2012',
        'superconducting',
        1_000_000_000,
        1.1,
        '1.1 days',
        '1 µs as re-stated (the paper assumes 200 ns)',
        'Surface code',
      ],
      [
        'ogorman-campbell-2017',
        'other',
        230_000_000,
        3.7,
        '3.7 days',
        '10 µs (1 µs reaction)',
        'Surface code with long-range interactions (a distributed design such as ion traps)',
      ],
    ] as const
  ).map(([id, h, q, d, t, c, v]): RsaResourceEstimate => ({
    studyId: id,
    series: id,
    hardware: h,
    variant: `${v}, as re-stated at n = 2048 by Gidney & Ekerå (2019)`,
    physicalQubits: q,
    runtimeDays: d,
    runtimeText: t,
    errorRate: '10⁻³',
    cycleTime: c,
    location: 'Gidney & Ekerå (2019), Table 2',
  })),
  {
    studyId: 'gheorghiu-mosca-2019',
    series: 'gheorghiu-mosca-2019',
    hardware: 'superconducting',
    variant: 'Surface code, one-day target',
    physicalQubits: 172_000_000,
    runtimeDays: 1,
    runtimeText: '24 hours',
    errorRate: '10⁻³ per gate',
    cycleTime: '200 ns surface-code cycle',
    location: 'Fig. 45 caption; 200 ns cycle in Section II',
  },
  // Gidney & Ekerå 2019, its own three rows of Table 2
  ...(
    [
      [16_000_000, 6, '6 days', '1 CCZ factory'],
      [19_000_000, 0.36, '0.36 days', '14 CCZ factories, one thread'],
      [20_000_000, 0.31, '0.31 days (title: 8 hours)', '28 CCZ factories, parallel runways'],
    ] as const
  ).map(([q, d, t, v]): RsaResourceEstimate => ({
    studyId: 'gidney-ekera-2019',
    series: 'gidney-ekera-2019',
    hardware: 'superconducting',
    variant: `Surface code, ${v}`,
    physicalQubits: q,
    runtimeDays: d,
    runtimeText: t,
    errorRate: '10⁻³',
    cycleTime: '1 µs (10 µs reaction)',
    location: 'Table 2',
  })),
  // Litinski & Nickerson 2022: one 19-million-qubit grid, baseline vs active-volume architecture
  ...(
    [
      ['superconducting', 2, '48 hours', 'Baseline surface-code architecture', '1 µs'],
      [
        'superconducting',
        54 / (60 * DAY_HOURS),
        '54 minutes',
        'Active-volume architecture (needs non-local connections and about 1 µs reaction)',
        '1 µs',
      ],
      ['trapped-ions', 5.4 * 365, '5.4 years', 'Baseline surface-code architecture', '1 ms'],
      [
        'trapped-ions',
        37,
        '37 days',
        'Active-volume architecture (needs non-local connections)',
        '1 ms',
      ],
    ] as const
  ).map(([h, d, t, v, c]): RsaResourceEstimate => ({
    studyId: 'litinski-nickerson-2022',
    series: `litinski-nickerson-2022-${h}`,
    hardware: h,
    variant: v,
    physicalQubits: 19_000_000,
    runtimeDays: d,
    runtimeText: t,
    errorRate: 'logical error 10^(−d/2) per block, d = 26–28',
    cycleTime: c,
    location: 'Introduction and Appendix A',
  })),
  {
    studyId: 'gouzien-2023',
    series: 'gouzien-2023',
    hardware: 'cat-qubits',
    variant: 'Repetition cat code',
    physicalQubits: 349_133,
    runtimeDays: 4,
    runtimeText: '4 days (expected)',
    errorRate: 'κ₁/κ₂ = 10⁻⁵',
    cycleTime: '500 ns',
    location: 'Table V, n = 2048 row',
  },
  {
    studyId: 'ruiz-2024',
    series: 'ruiz-2024',
    hardware: 'cat-qubits',
    variant: 'LDPC-cat code memory, same hardware assumptions as Gouzien et al.',
    physicalQubits: 95_941,
    runtimeDays: 7,
    runtimeText: '7 days',
    errorRate: 'κ₁/κ₂ = 10⁻⁵',
    cycleTime: '900 ns',
    location: 'Appendix E',
  },
  {
    studyId: 'gidney-2025',
    series: 'gidney-2025',
    hardware: 'superconducting',
    variant: 'Surface code, yoked storage, cultivation',
    physicalQubits: 897_864,
    runtimeDays: 4.96,
    runtimeText: '4.96 days (rounded up to “less than a week”)',
    errorRate: '10⁻³',
    cycleTime: '1 µs (10 µs reaction)',
    location: 'Section 3.2',
  },
  // Webster et al. 2026: Table VI gives the minimum physical qubits for a runtime of at most
  // one year / month / week / day. A count repeated for a longer limit is left out.
  ...(
    [
      [
        'superconducting',
        '1 µs (10 µs reaction)',
        '10⁻³',
        94_000,
        30,
        'at most one month',
        'Table VI',
      ],
      [
        'superconducting',
        '1 µs (10 µs reaction)',
        '10⁻³',
        135_000,
        7,
        'at most one week',
        'Table VI',
      ],
      [
        'superconducting',
        '1 µs (10 µs reaction)',
        '10⁻³',
        381_000,
        1,
        'at most one day',
        'Table VI',
      ],
      [
        'superconducting',
        '1 µs (10 µs reaction)',
        '10⁻³',
        1_000_000,
        8 / DAY_HOURS,
        'eight hours',
        'Section VI results text',
      ],
      [
        'trapped-ions',
        '1 ms (10 ms reaction)',
        '10⁻⁴',
        278_000,
        365,
        'at most one year',
        'Table VI',
      ],
      [
        'trapped-ions',
        '1 ms (10 ms reaction)',
        '10⁻⁴',
        2_700_000,
        30,
        'at most one month',
        'Table VI',
      ],
      [
        'trapped-ions',
        '1 ms (10 ms reaction)',
        '10⁻⁴',
        12_000_000,
        7,
        'at most one week',
        'Table VI',
      ],
      [
        'trapped-ions',
        '1 ms (10 ms reaction)',
        '10⁻⁴',
        108_000_000,
        1,
        'at most one day',
        'Table VI',
      ],
      [
        'neutral-atoms',
        '1 ms (10 ms reaction)',
        '10⁻³',
        871_000,
        365,
        'at most one year',
        'Table VI',
      ],
      [
        'neutral-atoms',
        '1 ms (10 ms reaction)',
        '10⁻³',
        9_500_000,
        30,
        'at most one month',
        'Table VI',
      ],
      [
        'neutral-atoms',
        '1 ms (10 ms reaction)',
        '10⁻³',
        19_000_000,
        15,
        '15 days',
        'Section VI results text',
      ],
      [
        'neutral-atoms',
        '1 ms (10 ms reaction)',
        '10⁻³',
        44_000_000,
        7,
        'at most one week',
        'Table VI',
      ],
    ] as const
  ).map(([h, c, e, q, d, t, loc]): RsaResourceEstimate => ({
    studyId: 'webster-2026',
    series: `webster-2026-${h}`,
    hardware: h,
    variant: `qLDPC (Pinnacle), ${HARDWARE_LABELS[h].toLowerCase()} parameters`,
    physicalQubits: q,
    runtimeDays: d,
    runtimeText: t,
    errorRate: e,
    cycleTime: c,
    location: loc,
  })),
  // Cain et al. 2026 (Oratomic), 1 ms cycle; Fig. 3b annotations have one significant figure
  ...(
    [
      [11_033, 43_000, '4.3 × 10⁴ days', 'Space-efficient'],
      [13_255, 10_000, '1.0 × 10⁴ days', 'Balanced'],
      [68_000, 870, '8.7 × 10² days', 'Time-efficient, P = 100'],
      [102_000, 97, '97 days', 'Time-efficient, P = 1,160'],
    ] as const
  ).map(([q, d, t, v]): RsaResourceEstimate => ({
    studyId: 'cain-2026',
    series: 'cain-2026',
    hardware: 'neutral-atoms',
    variant: `High-rate codes, ${v}`,
    physicalQubits: q,
    runtimeDays: d,
    runtimeText: t,
    errorRate: 'slightly below the 0.093% the paper gives for ECC-256 (Fig. 3a)',
    cycleTime: '1 ms',
    location: 'Fig. 3b annotations (97 days and 102,000 qubits also in the main text)',
  })),
  // Pappalardo et al. 2026 (Alice & Bob), LDPC-cat architecture
  ...(
    [
      [21_188, 8.08, '8.08 days', 'Space-efficient'],
      [22_593, 3.14, '3.14 days', 'Balanced'],
      [610_530, 1.25 / DAY_HOURS, '1.25 hours', 'Time-efficient'],
    ] as const
  ).map(([q, d, t, v]): RsaResourceEstimate => ({
    studyId: 'pappalardo-2026',
    series: 'pappalardo-2026',
    hardware: 'cat-qubits',
    variant: `LDPC-cat code, ${v}`,
    physicalQubits: q,
    runtimeDays: d,
    runtimeText: t,
    errorRate: 'phase-flip 5 × 10⁻⁴, no bit flips',
    cycleTime: '1 µs (10 µs reaction)',
    location: 'Table 2',
  })),
]

/**
 * Gidney (2025) Fig. 1: "Historical estimates, with comparable physical assumptions, of the
 * physical qubit cost of factoring 2048 bit RSA integers". Values from the plotting script in
 * the paper's Zenodo upload (doi:10.5281/zenodo.15347487); they match Gidney & Ekerå (2019)
 * Table 2.
 * Runtimes are not normalised there, so this series has no time axis.
 */
export const RSA2048_QUBIT_HISTORY: { year: number; label: string; physicalQubits: number }[] = [
  { year: 2010, label: 'Jones et al.', physicalQubits: 620e6 },
  { year: 2012, label: 'Fowler et al.', physicalQubits: 1000e6 },
  { year: 2017, label: 'O’Gorman & Campbell', physicalQubits: 230e6 },
  { year: 2019, label: 'Gheorghiu & Mosca', physicalQubits: 170e6 },
  { year: 2019, label: 'Gidney & Ekerå', physicalQubits: 20e6 },
  { year: 2025, label: 'Gidney', physicalQubits: 1e6 },
]

export const RSA2048_HISTORY_SOURCE = {
  label: 'Gidney (2025), Figure 1 and its Zenodo data',
  url: 'https://doi.org/10.5281/zenodo.15347487',
}

/** Published work deliberately not plotted, and why. */
export const RSA2048_NOT_PLOTTED: { label: string; url: string; reason: string }[] = [
  {
    label: 'Litinski & Nickerson (2022), photonic version',
    url: 'https://arxiv.org/abs/2211.15465',
    reason:
      'Its photonic design counts resource-state generators, not qubits (9,700 generators with an active-volume layout finish in 54 minutes), so only its 19-million-qubit grid figures are plotted.',
  },
  {
    label: 'Häner et al., IonQ (2026)',
    url: 'https://arxiv.org/abs/2609.05625',
    reason:
      'Estimates 256-bit elliptic-curve discrete logarithms (about 20,000 trapped-ion qubits, 26 days), not RSA-2048; an RSA-2048 point drawn from it would be an extrapolation, not a published figure.',
  },
]

export function formatQubits(n: number): string {
  // billions as "bn": a bare "B" after a number reads as bytes
  if (n >= 1e9) return `${+(n / 1e9).toFixed(2)}bn`
  if (n >= 1e6) return `${+(n / 1e6).toFixed(2)}M`
  if (n >= 1e3) return `${+(n / 1e3).toFixed(1)}k`
  return String(n)
}

export function formatDays(d: number): string {
  if (d < 1) return `${+(d * 24).toFixed(2)} h`
  if (d < 365) return `${+d.toFixed(2)} days`
  return `${+(d / 365).toFixed(1)} years`
}
