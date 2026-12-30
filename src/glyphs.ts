/**
 * The shapes Russian symbols are built from, in symbol units (a tank diamond is 48 units long).
 * Proportions are measured from The Russian Way of War, pp. 391-401. Ground symbols face left and
 * air defence symbols face up, as the book prints them.
 */

import { arc, circle, dot, head, inked, line, place, poly, rotate, text, type Point, type Prim } from './geometry'

/* Vehicle bodies */

export const DIAMOND_NOSE = 24
export const HULL_NOSE = 21
export const TRUCK_NOSE = 19.5

export const diamond = (): Prim[] => [poly([[-24, 0], [0, -13], [24, 0], [0, 13]], true)]
export const hull = (): Prim[] => [poly([[-21, 0], [-10, -10], [21, -10], [21, 10], [-10, 10]], true)]
export const ifv = (): Prim[] => [...hull(), line(14, -10, 14, 10)]
export const truck = (): Prim[] => [arc(-9.5, 0, 10, 90, 270), poly([[-9.5, -10], [19.5, -10], [19.5, 10], [-9.5, 10]], false)]
/** Filled band across the rear of a reconnaissance vehicle. */
export const band = (x0: number, x1: number): Prim => poly([[x0, -10], [x1, -10], [x1, 10], [x0, 10]], true, true)
/** Towing hook behind a recovery vehicle. */
export const hook = (x: number): Prim[] => [line(x, 0, x + 3, 0), arc(x + 7.5, 0, 4.5, 180, 360)]

export const upright = (prims: readonly Prim[]): Prim[] => rotate(prims, 90)

/* Weapons */

export const tick = (x: number, half: number): Prim => line(x, -half, x, half)
const fork = (x0: number, x1: number, half: number): Prim => poly([[x1, -half], [x0, 0], [x1, half]], false)

interface Gun { x0: number; x1: number; dashes: readonly [number, number]; ticks?: readonly number[]; fork?: readonly [number, number]; dot?: number; gap?: number; half?: number }

/** A gun: its barrel line, the two carriage dashes beside it, and calibre ticks at the rear. */
export function gun(g: Gun): Prim[] {
  const gap = g.gap ?? 5
  return [
    line(g.x0, 0, g.x1, 0),
    line(g.dashes[0], -gap, g.dashes[1], -gap),
    line(g.dashes[0], gap, g.dashes[1], gap),
    ...(g.ticks ?? []).map((x) => tick(x, g.half ?? 5)),
    ...(g.fork ? [fork(g.fork[0], g.fork[1], g.half ?? 4.5)] : []),
    ...(g.dot === undefined ? [] : [dot(g.dot, 0, 3)]),
  ]
}

export const machineGun = (ticks: readonly number[], end: number): Prim[] => [line(-16, 0, end, 0), ...ticks.map((x) => tick(x, 7))]
export const launcher = (ticks: readonly number[], through: boolean): Prim[] => [line(-17, 0, through ? 17 : 9.5, 0), ...ticks.map((x) => tick(x, 5.5)), fork(9.5, 17, 6)]
export const missileFork = (x: number): Prim => fork(x, x + 6.5, 5.5)
export const box = (half: number): Prim => poly([[-half, -half], [half, -half], [half, half], [-half, half]], true)

const calibre = (from: number, size: 0 | 1 | 2): Prim[] =>
  size === 0 ? [] : [line(from, 0, from + 6, 0), tick(from + 6, 5), ...(size === 2 ? [tick(from + 11, 5)] : [])]

export const rocketLauncher = (size: 0 | 1 | 2): Prim[] => [
  box(10.5), line(-10.5, -10.5, -16.5, -16), line(-10.5, 10.5, -16.5, 16),
  ...(size === 0 ? [line(10.5, 0, 17, 0)] : calibre(10.5, size)),
]

export const mortar = (size: 0 | 1 | 2): Prim[] => [
  circle(0, 0, 11), line(-10, -16.5, 4, -10.25), line(-10, 16.5, 4, 10.25), ...calibre(11, size),
]

/** An upward arrow from y0 (bottom) to y1 (tip). */
export const arrowUp = (y0: number, y1: number, len = 8): Prim[] => [line(0, y0, 0, y1 + len * 0.7), head(0, y1, -90, len)]
const bar = (y: number, half: number): Prim => line(-half, y, half, y)

export const missile = (bars: readonly number[]): Prim[] => [
  circle(0, 0, 8), ...arrowUp(-8, -25), line(0, 8, 0, bars[0] ?? 17), ...bars.map((y) => bar(y, 6.5)),
]

export const flak = (bars: readonly number[]): Prim[] => [
  ...arrowUp(17, -21), line(-6.5, -7, -6.5, 8), line(6.5, -7, 6.5, 8), ...bars.map((y) => bar(y, 5.5)),
]

export type SamRange = 'general' | 'close' | 'short' | 'medium'

/** Anti-aircraft missile: an arrow on a base whose shape gives the range. */
export function sam(range: SamRange): Prim[] {
  const serifs = (half: number, y0: number, y1: number): Prim[] => [line(-half, y0, -half, y1), line(half, y0, half, y1)]
  switch (range) {
    case 'general': return [...arrowUp(20, -21), bar(20, 9)]
    case 'close': return [...arrowUp(20, -21), bar(20, 9), ...serifs(9, 14.5, 20)]
    case 'short': return [...arrowUp(20, -21), bar(20, 9), ...serifs(9, 16.5, 23.5)]
    case 'medium': return [...arrowUp(16, -21), bar(16, 11), bar(21.5, 11), ...serifs(11, 13.5, 24)]
  }
}

/** An infantry flamethrower: a circle crossed by one line (light) or two (heavy). */
export const flamethrower = (heavy: boolean): Prim[] => [
  circle(5, 0, 14), line(-24, 0, -9, 0),
  ...(heavy ? [line(0.8, -13.3, 0.8, 13.3), line(9.2, -13.3, 9.2, 13.3)] : [line(5, -14, 5, 14)]),
]

/* Aircraft. The rotor hub or wing crosses the mast above the centre. */

const HUB = -14
const blades = (dx: number, dy: number): Prim[] => [line(-dx, HUB - dy, dx, HUB + dy), line(-dx, HUB + dy, dx, HUB - dy)]
const mast = (from = HUB, to = 18): Prim => line(0, from, 0, to)
const arrowTo = (x0: number, y0: number, x1: number, y1: number, len = 8): Prim[] => {
  const a = Math.atan2(y1 - y0, x1 - x0)
  return [line(x0, y0, x1 - len * 0.7 * Math.cos(a), y1 - len * 0.7 * Math.sin(a)), head(x1, y1, (a * 180) / Math.PI, len)]
}
const badge = (r: number, inside: Prim[]): Prim[] => [mast(HUB, 1 - r), circle(0, 1, r), ...inside, mast(1 + r)]
const letter = (s: string, size: number): Prim[] => inked('text', [text(0, 1 + size * 0.36, s, size, 'middle')])

export type HelicopterRole = 'general' | 'combat' | 'ew' | 'asw' | 'recon' | 'transport' | 'medevac' | 'artillery-spotting'

export function helicopter(role: HelicopterRole): Prim[] {
  switch (role) {
    case 'general': return [...blades(14, 7.5), mast()]
    case 'combat': return [...blades(12, 6), poly([[-5.5, HUB - 2.8], [0, HUB - 8], [5.5, HUB - 2.8]], false), mast()]
    case 'ew': {
      const bolt = (s: 1 | -1): Prim[] => [poly([[0, 5], [s * 6, -1], [s * 6, 5]], false), ...arrowTo(s * 6, 5, s * 18, -7, 7)]
      return [...blades(11, 6), mast(), ...bolt(1), ...bolt(-1)]
    }
    case 'asw': return [...blades(12, 6), circle(0, HUB - 4.5, 4), mast()]
    case 'recon': return [line(-12, HUB - 6, 12, HUB + 6), ...arrowTo(-12, HUB + 6, 15, HUB - 7.5), mast()]
    case 'transport': return [...blades(12, 6), ...badge(7, letter('Т', 9))]
    case 'medevac': return [...blades(12, 6), ...badge(7, [line(-3.2, 1, 3.2, 1), line(0, -2.2, 0, 4.2)])]
    case 'artillery-spotting': return [line(-7, HUB - 7 - 3, 5, HUB + 5 - 3), ...arrowTo(-7, HUB + 5 - 3, 10, HUB - 9 - 3, 6), mast(HUB - 3.5, -8), circle(0, 1, 9), ...letter('К', 11), mast(10)]
  }
}

export const uav = (medium: boolean): Prim[] => {
  const y = -8
  const top = medium ? y - 5 : y
  return [
    line(-14, y, 14, y), ...(medium ? [line(-14, top, 14, top)] : []),
    line(-14, top - 4.5, -14, y + 4.5), line(14, top - 4.5, 14, y + 4.5),
    line(0, y, 0, 19), ...arrowTo(-14, y + 14, 15, y - 15),
  ]
}

/* Radars */

const stand = (): Prim[] => [poly([[0, -8], [17, 18], [-17, 18]], true), dot(0, 9.5, 3.5)]
export const surveillanceRadar = (): Prim[] => [
  ...stand(), line(-17, -8, 17, -8),
  line(-25, -4, -17.5, -12), line(-20.5, -4, -13, -12), line(13, -4, 20.5, -12), line(17.5, -4, 25, -12),
]
export const counterBatteryRadar = (): Prim[] => [...stand(), arc(-11, -20.5, 17.5, -40, 133), ...arrowTo(0, -8, -19, -25.5, 10)]

/* Fortifications */

/** A closed ring sector as a filled polygon; angles as elsewhere. */
function sector(cx: number, r0: number, r1: number, a0: number, a1: number): Prim {
  const at = (r: number, a: number): Point => [cx + r * Math.cos((a * Math.PI) / 180), r * Math.sin((a * Math.PI) / 180)]
  const steps = 10
  const run = Array.from({ length: steps + 1 }, (_, i) => a0 + ((a1 - a0) * i) / steps)
  return poly([...run.map((a) => at(r1, a)), ...run.reverse().map((a) => at(r0, a))], true, true)
}

/** A fighting position: a parapet facing left whose inner face is at x. */
export function rampart(x: number): Prim[] {
  const cx = x + 20
  return [sector(cx, 20, 25.5, 144, 216), ...[149, 169.5, 190.5, 211].map((a) => sector(cx, 25, 34, a - 4.2, a + 4.2))]
}

export const bunker = (inside: Prim[]): Prim[] => [
  poly([[-18.5, -15], [18.5, -15], [18.5, 3], [-18.5, 3]], true), ...inside, poly([[0, 3], [0, 9], [6.5, 9], [6.5, 15]], false),
]

/* Command post flags. The foot of the staff marks the position, so it is the origin. */

const TOP = -44
const FLY = TOP + 17

export const staff = (): Prim => line(0, 0, 0, TOP)
export const flag = (pts: readonly Point[], ...inside: Prim[]): Prim[] => [staff(), poly([[0, TOP], ...pts, [0, FLY]], false), ...inside]
export const RECT: readonly Point[] = [[40, TOP], [40, FLY]]
export const SWALLOWTAIL: readonly Point[] = [[40, TOP], [30, TOP + 8.5], [40, FLY]]
export const SLANT_IN: readonly Point[] = [[40, TOP], [34, FLY]]
export const SLANT_OUT: readonly Point[] = [[34, TOP], [40, FLY]]
export const TRIANGLE: readonly Point[] = [[16, TOP + 8.5]]
export const armyBars = (): Prim[] => [line(0, TOP + 3.6, 40, TOP + 3.6), line(0, FLY - 3.6, 40, FLY - 3.6)]
export const corpsBars = (): Prim[] => [line(3.8, TOP, 3.8, FLY), line(36.2, TOP, 36.2, FLY)]

/** Lettering inside a flag, shrunk to fit `width` units. */
export function flagText(s: string, x: number, width: number): Prim[] {
  if (!s) return []
  const size = Math.min(9.5, width / (Math.max(1, s.length) * 0.72))
  return inked('text', [text(x, TOP + 8.5 + size * 0.36, s, size, 'middle')])
}

export const rhombusTab = (): Prim[] => [staff(), poly([[34, TOP], [0, TOP], [0, FLY], [34, FLY]], false), poly([[26, TOP + 8.5], [34.5, TOP], [43, TOP + 8.5], [34.5, FLY]], true)]
export const triangleTab = (): Prim[] => [staff(), poly([[0, TOP], [44, TOP], [28, FLY], [0, FLY]], false), line(28, TOP, 28, FLY)]

/** The wavy pennant of a front or fleet command post. */
export function pennant(): Prim[] {
  const smooth = (p: readonly Point[]): Point[] => {
    const out: Point[] = []
    for (let i = 0; i < p.length - 1; i++) {
      const [a, b, c, d] = [p[i - 1] ?? p[i], p[i], p[i + 1], p[i + 2] ?? p[i + 1]] as [Point, Point, Point, Point]
      for (let s = 0; s < 8; s++) {
        const t = s / 8
        const f = (k: 0 | 1): number => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)
        out.push([f(0), f(1)])
      }
    }
    return [...out, p[p.length - 1] as Point]
  }
  const upper: Point[] = [[0, -44], [5, -40.6], [12, -41], [24, -37], [32, -36], [40, -31.5]]
  const lower: Point[] = [[40, -31.5], [28, -31.2], [22, -28.2], [12, -28], [6, -24.4], [0, -24]]
  return [staff(), poly([...smooth(upper), ...smooth(lower).slice(1)], false)]
}

/* Other */

export function star(r: number): Prim {
  return poly(Array.from({ length: 10 }, (_, i): Point => {
    const a = ((i * 36 - 90) * Math.PI) / 180
    const q = i % 2 === 0 ? r : r * 0.382
    return [q * Math.cos(a), q * Math.sin(a)]
  }), true, true)
}

export { place }
