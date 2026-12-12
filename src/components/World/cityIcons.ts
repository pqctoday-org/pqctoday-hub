// SPDX-License-Identifier: AGPL-3.0-only
// Rooftop emblem drawings for every interactive building in the 3D city. Each icon is drawn onto a
// 2D canvas and mapped onto a gently spinning circular rooftop badge so learners can spot sectors
// at a glance from any camera angle.

import { BADGE_INK } from './cityPalette'

type DrawIcon = (ctx: CanvasRenderingContext2D) => void

/** Icons are drawn in a normalized 100x100 coordinate space centered at (50, 50). */
export const BUILDING_ICONS: Record<string, DrawIcon> = {
  airport: (ctx) => {
    // Classic top-down airplane silhouette pointing up-right
    ctx.save()
    ctx.translate(50, 50)
    ctx.rotate(-Math.PI / 4)
    ctx.beginPath()
    ctx.moveTo(0, -28)
    ctx.lineTo(5, -14)
    ctx.lineTo(28, 2)
    ctx.lineTo(28, 8)
    ctx.lineTo(5, 2)
    ctx.lineTo(5, 16)
    ctx.lineTo(13, 22)
    ctx.lineTo(13, 27)
    ctx.lineTo(0, 23)
    ctx.lineTo(-13, 27)
    ctx.lineTo(-13, 22)
    ctx.lineTo(-5, 16)
    ctx.lineTo(-5, 2)
    ctx.lineTo(-28, 8)
    ctx.lineTo(-28, 2)
    ctx.lineTo(-5, -14)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  },

  'container-port': (ctx) => {
    // Anchor
    ctx.lineWidth = 6.5
    ctx.beginPath()
    ctx.arc(50, 27, 6.5, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(50, 34)
    ctx.lineTo(50, 76)
    ctx.moveTo(35, 44)
    ctx.lineTo(65, 44)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(50, 56, 22, 0.15 * Math.PI, 0.85 * Math.PI)
    ctx.stroke()
  },

  'launch-site': (ctx) => {
    // Rocket pointing up
    ctx.beginPath()
    ctx.moveTo(50, 18)
    ctx.quadraticCurveTo(64, 34, 62, 62)
    ctx.lineTo(38, 62)
    ctx.quadraticCurveTo(36, 34, 50, 18)
    ctx.closePath()
    ctx.fill()
    // Fins
    ctx.beginPath()
    ctx.moveTo(38, 50)
    ctx.lineTo(26, 68)
    ctx.lineTo(38, 64)
    ctx.moveTo(62, 50)
    ctx.lineTo(74, 68)
    ctx.lineTo(62, 64)
    ctx.fill()
    // Exhaust flame
    ctx.beginPath()
    ctx.moveTo(43, 66)
    ctx.lineTo(50, 82)
    ctx.lineTo(57, 66)
    ctx.closePath()
    ctx.fill()
  },

  bank: (ctx) => {
    // Classical bank pediment + 3 columns + base
    ctx.beginPath()
    ctx.moveTo(22, 39)
    ctx.lineTo(50, 21)
    ctx.lineTo(78, 39)
    ctx.closePath()
    ctx.fill()
    ctx.fillRect(28, 43, 8, 24)
    ctx.fillRect(46, 43, 8, 24)
    ctx.fillRect(64, 43, 8, 24)
    ctx.fillRect(22, 70, 56, 7)
  },

  'digital-asset-exchange-custody-vault': (ctx) => {
    // Vault door with dial
    ctx.lineWidth = 6
    ctx.strokeRect(24, 24, 52, 52)
    ctx.beginPath()
    ctx.arc(50, 50, 14, 0, Math.PI * 2)
    ctx.stroke()
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4
      ctx.beginPath()
      ctx.moveTo(50 + Math.cos(a) * 6, 50 + Math.sin(a) * 6)
      ctx.lineTo(50 + Math.cos(a) * 18, 50 + Math.sin(a) * 18)
      ctx.stroke()
    }
  },

  'office-tower-every-organisation': (ctx) => {
    // Shield with checkmark (shared trust services)
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(50, 20)
    ctx.lineTo(74, 30)
    ctx.lineTo(74, 52)
    ctx.quadraticCurveTo(74, 70, 50, 80)
    ctx.quadraticCurveTo(26, 70, 26, 52)
    ctx.lineTo(26, 30)
    ctx.closePath()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(38, 50)
    ctx.lineTo(47, 59)
    ctx.lineTo(64, 40)
    ctx.stroke()
  },

  'data-centre': (ctx) => {
    // Three stacked server blades
    for (const y of [24, 44, 64]) {
      ctx.lineWidth = 5
      ctx.strokeRect(24, y, 52, 13)
      ctx.beginPath()
      ctx.arc(33, y + 6.5, 2.5, 0, Math.PI * 2)
      ctx.arc(42, y + 6.5, 2.5, 0, Math.PI * 2)
      ctx.fill()
    }
  },

  'government-defence-building': (ctx) => {
    // 5-point star inside a shield outline
    ctx.lineWidth = 5.5
    ctx.beginPath()
    ctx.moveTo(50, 20)
    ctx.lineTo(74, 29)
    ctx.lineTo(72, 54)
    ctx.quadraticCurveTo(68, 71, 50, 80)
    ctx.quadraticCurveTo(32, 71, 28, 54)
    ctx.lineTo(26, 29)
    ctx.closePath()
    ctx.stroke()
    ctx.beginPath()
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 15 : 6.5
      const a = -Math.PI / 2 + (i * Math.PI) / 5
      const x = 50 + Math.cos(a) * r
      const y = 50 + Math.sin(a) * r
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.fill()
  },

  'hospital-pharmacy': (ctx) => {
    // Bold medical cross
    ctx.fillRect(41, 22, 18, 56)
    ctx.fillRect(22, 41, 56, 18)
  },

  'shop-till-card': (ctx) => {
    // Payment card with stripe and chip
    ctx.lineWidth = 5.5
    ctx.strokeRect(20, 31, 60, 38)
    ctx.fillRect(20, 41, 60, 8)
    ctx.fillRect(28, 55, 14, 8)
  },

  'software-company': (ctx) => {
    // Code brackets </>
    ctx.lineWidth = 6.5
    ctx.beginPath()
    ctx.moveTo(37, 34)
    ctx.lineTo(22, 50)
    ctx.lineTo(37, 66)
    ctx.moveTo(63, 34)
    ctx.lineTo(78, 50)
    ctx.lineTo(63, 66)
    ctx.moveTo(54, 29)
    ctx.lineTo(46, 71)
    ctx.stroke()
  },

  'street-car': (ctx) => {
    // Front-view car silhouette
    ctx.beginPath()
    ctx.moveTo(28, 48)
    ctx.lineTo(35, 31)
    ctx.lineTo(65, 31)
    ctx.lineTo(72, 48)
    ctx.lineTo(76, 50)
    ctx.lineTo(76, 66)
    ctx.lineTo(24, 66)
    ctx.lineTo(24, 50)
    ctx.closePath()
    ctx.fill()
    // Wheels
    ctx.fillRect(27, 65, 11, 9)
    ctx.fillRect(62, 65, 11, 9)
  },

  'chip-factory': (ctx) => {
    // Microchip with pins
    ctx.lineWidth = 5.5
    ctx.strokeRect(33, 33, 34, 34)
    ctx.fillRect(42, 42, 16, 16)
    for (const o of [40, 50, 60]) {
      ctx.beginPath()
      ctx.moveTo(o, 21)
      ctx.lineTo(o, 33)
      ctx.moveTo(o, 67)
      ctx.lineTo(o, 79)
      ctx.moveTo(21, o)
      ctx.lineTo(33, o)
      ctx.moveTo(67, o)
      ctx.lineTo(79, o)
      ctx.stroke()
    }
  },

  'smart-home-factory-floor': (ctx) => {
    // House with wireless arc
    ctx.beginPath()
    ctx.moveTo(50, 23)
    ctx.lineTo(77, 47)
    ctx.lineTo(70, 47)
    ctx.lineTo(70, 74)
    ctx.lineTo(30, 74)
    ctx.lineTo(30, 47)
    ctx.lineTo(23, 47)
    ctx.closePath()
    ctx.fill()
  },

  'cinema-broadcaster': (ctx) => {
    // Play triangle inside a rounded screen frame
    ctx.lineWidth = 5.5
    ctx.strokeRect(21, 28, 58, 44)
    ctx.beginPath()
    ctx.moveTo(43, 39)
    ctx.lineTo(62, 50)
    ctx.lineTo(43, 61)
    ctx.closePath()
    ctx.fill()
  },

  'passport-office-border-gate': (ctx) => {
    // Passport booklet with globe circle
    ctx.lineWidth = 5.5
    ctx.strokeRect(28, 21, 44, 58)
    ctx.beginPath()
    ctx.arc(50, 46, 12, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(38, 46)
    ctx.lineTo(62, 46)
    ctx.moveTo(50, 34)
    ctx.lineTo(50, 58)
    ctx.moveTo(38, 68)
    ctx.lineTo(62, 68)
    ctx.stroke()
  },

  'telecom-mast-exchange': (ctx) => {
    // Radio mast with signal arcs
    ctx.lineWidth = 5.5
    ctx.beginPath()
    ctx.arc(50, 38, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(50, 43)
    ctx.lineTo(36, 77)
    ctx.moveTo(50, 43)
    ctx.lineTo(64, 77)
    ctx.moveTo(41, 65)
    ctx.lineTo(59, 65)
    ctx.stroke()
    for (const r of [14, 24]) {
      ctx.beginPath()
      ctx.arc(50, 38, r, -Math.PI * 0.8, -Math.PI * 0.2)
      ctx.stroke()
    }
  },

  'insurance-office': (ctx) => {
    // Protective umbrella
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.arc(50, 50, 26, Math.PI, 0)
    ctx.closePath()
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(50, 48)
    ctx.lineTo(50, 72)
    ctx.arc(44, 72, 6, 0, Math.PI)
    ctx.stroke()
  },

  'notary-law-office': (ctx) => {
    // Scales of justice
    ctx.lineWidth = 5.5
    ctx.beginPath()
    ctx.moveTo(50, 23)
    ctx.lineTo(50, 75)
    ctx.moveTo(34, 75)
    ctx.lineTo(66, 75)
    ctx.moveTo(25, 34)
    ctx.lineTo(75, 34)
    ctx.stroke()
    for (const x of [28, 72]) {
      ctx.beginPath()
      ctx.moveTo(x, 34)
      ctx.lineTo(x - 10, 54)
      ctx.lineTo(x + 10, 54)
      ctx.closePath()
      ctx.stroke()
    }
  },

  'power-plant-substation': (ctx) => {
    // Lightning bolt
    ctx.beginPath()
    ctx.moveTo(56, 18)
    ctx.lineTo(30, 53)
    ctx.lineTo(48, 53)
    ctx.lineTo(42, 82)
    ctx.lineTo(70, 45)
    ctx.lineTo(52, 45)
    ctx.closePath()
    ctx.fill()
  },

  'train-station-railway': (ctx) => {
    // Front-view train + rails
    ctx.lineWidth = 5.5
    ctx.strokeRect(30, 22, 40, 44)
    ctx.fillRect(36, 29, 28, 16)
    ctx.beginPath()
    ctx.arc(39, 56, 3.5, 0, Math.PI * 2)
    ctx.arc(61, 56, 3.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(36, 66)
    ctx.lineTo(27, 80)
    ctx.moveTo(64, 66)
    ctx.lineTo(73, 80)
    ctx.moveTo(31, 74)
    ctx.lineTo(69, 74)
    ctx.stroke()
  },

  'university-campus': (ctx) => {
    // Graduation mortarboard
    ctx.beginPath()
    ctx.moveTo(50, 24)
    ctx.lineTo(80, 40)
    ctx.lineTo(50, 56)
    ctx.lineTo(20, 40)
    ctx.closePath()
    ctx.fill()
    ctx.lineWidth = 5.5
    ctx.beginPath()
    ctx.moveTo(32, 49)
    ctx.lineTo(32, 64)
    ctx.quadraticCurveTo(50, 74, 68, 64)
    ctx.lineTo(68, 49)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(76, 42)
    ctx.lineTo(76, 63)
    ctx.stroke()
  },

  'water-treatment-plant-dam': (ctx) => {
    // Water droplet
    ctx.beginPath()
    ctx.moveTo(50, 19)
    ctx.bezierCurveTo(72, 46, 73, 76, 50, 78)
    ctx.bezierCurveTo(27, 76, 28, 46, 50, 19)
    ctx.closePath()
    ctx.fill()
  },
}

/** Paint a crisp circular rooftop badge canvas for a building id and colour. */
export function makeBuildingBadgeCanvas(buildingId: string, color: string): HTMLCanvasElement {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  const r = size / 2
  // Coloured disc with crisp white outer ring
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(r, r, r - 6, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = BADGE_INK
  ctx.lineWidth = 14
  ctx.beginPath()
  ctx.arc(r, r, r - 13, 0, Math.PI * 2)
  ctx.stroke()

  // Draw the sector icon in crisp white in 100x100 space
  ctx.save()
  const pad = 28
  const scale = (size - pad * 2) / 100
  ctx.translate(pad, pad)
  ctx.scale(scale, scale)
  ctx.fillStyle = BADGE_INK
  ctx.strokeStyle = BADGE_INK
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  const draw = BUILDING_ICONS[buildingId]
  if (draw) draw(ctx)
  ctx.restore()

  return canvas
}
