// SPDX-License-Identifier: AGPL-3.0-only
import type { PersonaId } from '@/data/learningPersonas'
import { cn } from '@/lib/utils'

export interface RoleOpticGraphicProps {
  personaId: PersonaId
  className?: string
}

/**
 * Crisp 1.5 px scientific vector optical schematics for each of the 8 Hub personas
 * (Interference v4.0 Optical Vocabulary). Pure theme-aware SVG using `--primary` (teal),
 * `--secondary` (violet), and `--border` / `--foreground` lens strokes. 100% static (VG-70)
 * and decorative (`aria-hidden="true"`).
 */
export function RoleOpticGraphic({ personaId, className }: RoleOpticGraphicProps) {
  const teal = 'hsl(var(--primary))'
  const violet = 'hsl(var(--secondary))'
  const lensStroke = 'hsl(var(--foreground) / 0.45)'
  const lensFill = 'hsl(var(--card) / 0.65)'

  return (
    <div
      aria-hidden="true"
      data-role-optic={personaId}
      className={cn(
        'flex w-full items-center justify-center overflow-hidden rounded-[4px] py-2',
        className
      )}
    >
      <svg
        viewBox="0 0 360 96"
        className="h-20 w-full max-w-[360px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* 1. Executive / Business Leader — Branching paths */}
        {personaId === 'executive' && (
          <>
            <line x1="16" y1="48" x2="176" y2="48" stroke={teal} strokeWidth="1.75" />
            <ellipse
              cx="64"
              cy="48"
              rx="7"
              ry="26"
              fill={lensFill}
              stroke={lensStroke}
              strokeWidth="1.4"
            />
            <rect
              x="106"
              y="28"
              width="5"
              height="40"
              fill={lensFill}
              stroke={lensStroke}
              strokeWidth="1.3"
            />
            <polygon
              points="176,34 192,48 176,62 160,48"
              fill={lensFill}
              stroke={lensStroke}
              strokeWidth="1.4"
            />
            <polyline points="190,42 238,22 312,22" stroke={teal} strokeWidth="1.75" />
            <line x1="192" y1="48" x2="312" y2="48" stroke={teal} strokeWidth="1.75" />
            <polyline points="190,54 238,74 312,74" stroke={teal} strokeWidth="1.75" />
            <circle cx="318" cy="22" r="5.5" stroke={violet} strokeWidth="1.75" fill={lensFill} />
            <circle cx="318" cy="48" r="5.5" stroke={violet} strokeWidth="1.75" fill={lensFill} />
            <circle cx="318" cy="74" r="5.5" stroke={violet} strokeWidth="1.75" fill={lensFill} />
          </>
        )}

        {/* 2. GRC / Risk & Compliance — Evidence gates */}
        {personaId === 'grc' && (
          <>
            <line x1="16" y1="48" x2="306" y2="48" stroke={teal} strokeWidth="1.75" />
            <ellipse
              cx="64"
              cy="48"
              rx="7"
              ry="26"
              fill={lensFill}
              stroke={lensStroke}
              strokeWidth="1.4"
            />
            {[126, 178, 230].map((x) => (
              <g key={x}>
                <rect
                  x={x}
                  y="25"
                  width="11"
                  height="46"
                  fill={lensFill}
                  stroke={lensStroke}
                  strokeWidth="1.4"
                />
                <line
                  x1={x + 2.5}
                  y1="34"
                  x2={x + 8.5}
                  y2="34"
                  stroke={lensStroke}
                  strokeWidth="1.1"
                />
                <line
                  x1={x + 2.5}
                  y1="42"
                  x2={x + 8.5}
                  y2="42"
                  stroke={lensStroke}
                  strokeWidth="1.1"
                />
                <line
                  x1={x + 2.5}
                  y1="54"
                  x2={x + 8.5}
                  y2="54"
                  stroke={lensStroke}
                  strokeWidth="1.1"
                />
                <line
                  x1={x + 2.5}
                  y1="62"
                  x2={x + 8.5}
                  y2="62"
                  stroke={lensStroke}
                  strokeWidth="1.1"
                />
              </g>
            ))}
            <circle cx="318" cy="48" r="11" fill={lensFill} stroke={violet} strokeWidth="1.75" />
            <polyline points="313,48 317,52 324,44" stroke={violet} strokeWidth="1.75" />
          </>
        )}

        {/* 3. Developer / Engineer — Converging signals (hybrid key exchange) */}
        {personaId === 'developer' && (
          <>
            <polyline points="18,30 142,30 176,48" stroke={teal} strokeWidth="1.75" />
            <polyline points="18,66 142,66 176,48" stroke={violet} strokeWidth="1.75" />
            <ellipse
              cx="82"
              cy="30"
              rx="5.5"
              ry="15"
              fill={lensFill}
              stroke={lensStroke}
              strokeWidth="1.4"
            />
            <ellipse
              cx="82"
              cy="66"
              rx="5.5"
              ry="15"
              fill={lensFill}
              stroke={lensStroke}
              strokeWidth="1.4"
            />
            <rect
              x="176"
              y="36"
              width="44"
              height="24"
              rx="2"
              fill={lensFill}
              stroke={lensStroke}
              strokeWidth="1.4"
            />
            <path d="M178 39 C191 40 205 56 218 57" stroke={teal} strokeWidth="1.3" />
            <path d="M178 57 C191 56 205 40 218 39" stroke={violet} strokeWidth="1.3" />
            <line x1="220" y1="48" x2="342" y2="48" stroke={teal} strokeWidth="1.75" />
          </>
        )}

        {/* 4. Security Architect — Routed nodes */}
        {personaId === 'architect' && (
          <>
            <line x1="16" y1="48" x2="74" y2="48" stroke={teal} strokeWidth="1.75" />
            <ellipse
              cx="48"
              cy="48"
              rx="6.5"
              ry="26"
              fill={lensFill}
              stroke={lensStroke}
              strokeWidth="1.4"
            />
            <polyline points="74,48 118,22 242,22 286,48" stroke={teal} strokeWidth="1.65" />
            <line x1="74" y1="48" x2="286" y2="48" stroke={teal} strokeWidth="1.5" />
            <polyline points="74,48 118,74 242,74 286,48" stroke={teal} strokeWidth="1.65" />
            {/* Cross-routed violet policy mesh */}
            <line x1="118" y1="22" x2="180" y2="74" stroke={violet} strokeWidth="1.35" />
            <line x1="118" y1="74" x2="180" y2="22" stroke={violet} strokeWidth="1.35" />
            <line x1="180" y1="22" x2="242" y2="74" stroke={violet} strokeWidth="1.35" />
            <line x1="180" y1="74" x2="242" y2="22" stroke={violet} strokeWidth="1.35" />
            {[118, 180, 242].flatMap((x) =>
              [22, 48, 74].map((y) => (
                <circle
                  key={`${x}-${y}`}
                  cx={x}
                  cy={y}
                  r="4.2"
                  fill="hsl(var(--card))"
                  stroke={lensStroke}
                  strokeWidth="1.4"
                />
              ))
            )}
            <ellipse
              cx="312"
              cy="48"
              rx="6.5"
              ry="26"
              fill={lensFill}
              stroke={lensStroke}
              strokeWidth="1.4"
            />
            <line x1="286" y1="48" x2="344" y2="48" stroke={teal} strokeWidth="1.75" />
          </>
        )}

        {/* 5. IT Ops / DevOps — Pulse train */}
        {personaId === 'ops' && (
          <>
            <line x1="16" y1="54" x2="344" y2="54" stroke={teal} strokeWidth="1.6" />
            <ellipse
              cx="44"
              cy="48"
              rx="6.5"
              ry="26"
              fill={lensFill}
              stroke={lensStroke}
              strokeWidth="1.4"
            />
            <polyline
              points="66,46 72,46 72,34 80,34 80,46 88,46 88,34 96,34 96,46 104,46 104,34 112,34 112,46 118,46"
              stroke={teal}
              strokeWidth="1.5"
            />
            <rect
              x="128"
              y="38"
              width="32"
              height="24"
              rx="2"
              fill={lensFill}
              stroke={lensStroke}
              strokeWidth="1.4"
            />
            <polygon points="139,44 150,50 139,56" stroke={violet} strokeWidth="1.5" fill="none" />
            <polyline
              points="170,46 176,46 176,34 186,34 186,46 196,46 196,34 206,34 206,46 216,46"
              stroke={teal}
              strokeWidth="1.5"
            />
            <rect
              x="228"
              y="38"
              width="32"
              height="24"
              rx="2"
              fill={lensFill}
              stroke={lensStroke}
              strokeWidth="1.4"
            />
            <polygon points="239,44 250,50 239,56" stroke={violet} strokeWidth="1.5" fill="none" />
            <polyline
              points="270,46 278,46 278,34 290,34 290,46 302,46 302,34 314,34 314,46 324,46"
              stroke={teal}
              strokeWidth="1.5"
            />
          </>
        )}

        {/* 6. Researcher / Academic — Wavefronts */}
        {personaId === 'researcher' && (
          <>
            <line x1="16" y1="48" x2="344" y2="48" stroke={teal} strokeWidth="1.4" />
            <ellipse
              cx="46"
              cy="48"
              rx="6.5"
              ry="26"
              fill={lensFill}
              stroke={lensStroke}
              strokeWidth="1.4"
            />
            <rect
              x="112"
              y="22"
              width="4"
              height="52"
              fill={lensFill}
              stroke={lensStroke}
              strokeWidth="1.3"
            />
            {[16, 28, 40, 52, 64, 76].map((r) => (
              <path
                key={`t-${r}`}
                d={`M ${116 + r * 0.35} ${48 - r * 0.55} A ${r} ${r} 0 0 1 ${116 + r * 0.35} ${48 + r * 0.55}`}
                stroke={teal}
                strokeWidth="1.3"
                opacity={0.95 - r * 0.006}
              />
            ))}
            <rect
              x="204"
              y="22"
              width="4"
              height="52"
              fill={lensFill}
              stroke={lensStroke}
              strokeWidth="1.3"
            />
            {[16, 28, 40, 52, 64, 76, 88].map((r) => (
              <path
                key={`v-${r}`}
                d={`M ${208 + r * 0.38} ${48 - r * 0.55} A ${r} ${r} 0 0 1 ${208 + r * 0.38} ${48 + r * 0.55}`}
                stroke={violet}
                strokeWidth="1.3"
                opacity={0.95 - r * 0.006}
              />
            ))}
          </>
        )}

        {/* 7. Certification & Validation Engineer — Tolerance band */}
        {personaId === 'cert-engineer' && (
          <>
            <line x1="16" y1="48" x2="76" y2="48" stroke={teal} strokeWidth="1.75" />
            <ellipse
              cx="46"
              cy="48"
              rx="6.5"
              ry="26"
              fill={lensFill}
              stroke={lensStroke}
              strokeWidth="1.4"
            />
            <line
              x1="78"
              y1="28"
              x2="296"
              y2="28"
              stroke={violet}
              strokeWidth="1.35"
              strokeDasharray="6 4"
            />
            <line
              x1="78"
              y1="68"
              x2="296"
              y2="68"
              stroke={violet}
              strokeWidth="1.35"
              strokeDasharray="6 4"
            />
            <path
              d="M 76 48 Q 94 34 112 48 T 148 48 T 184 48 T 220 48 T 256 48 T 292 48 L 308 48"
              stroke={teal}
              strokeWidth="1.8"
            />
            <circle cx="320" cy="48" r="11" fill={lensFill} stroke={violet} strokeWidth="1.75" />
            <polyline points="315,48 319,52 326,44" stroke={violet} strokeWidth="1.75" />
          </>
        )}

        {/* 8. Curious Explorer — Prism */}
        {personaId === 'curious' && (
          <>
            <line x1="16" y1="52" x2="138" y2="52" stroke={teal} strokeWidth="1.75" />
            <ellipse
              cx="50"
              cy="50"
              rx="6.5"
              ry="26"
              fill={lensFill}
              stroke={lensStroke}
              strokeWidth="1.4"
            />
            <polygon
              points="158,18 122,76 194,76"
              fill={lensFill}
              stroke={lensStroke}
              strokeWidth="1.6"
            />
            <line x1="176" y1="45" x2="338" y2="20" stroke={teal} strokeWidth="1.5" />
            <line x1="178" y1="48" x2="338" y2="31" stroke={teal} strokeWidth="1.5" />
            <line x1="180" y1="51" x2="338" y2="42" stroke={teal} strokeWidth="1.4" />
            <line x1="182" y1="54" x2="338" y2="53" stroke={violet} strokeWidth="1.4" />
            <line x1="184" y1="57" x2="338" y2="64" stroke={violet} strokeWidth="1.5" />
            <line x1="186" y1="60" x2="338" y2="76" stroke={violet} strokeWidth="1.5" />
          </>
        )}
      </svg>
    </div>
  )
}
