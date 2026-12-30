/** Lines through points: smoothing, measuring, cutting, offsetting and dashing, all in symbol units. */

import { poly, type Point, type Prim } from './geometry'

/** A line with the distance along it at every point. */
export interface Path {
  readonly pts: readonly Point[]
  readonly at: readonly number[]
  readonly length: number
}

/** A place on a path: its position, the direction of travel and the unit vector to the left of it. */
export interface Station {
  readonly p: Point
  /** Direction of travel in degrees, 0 = right, clockwise on screen. */
  readonly angle: number
  readonly left: Point
}

/** Most dashes or marks one drawing repeats along its line. Past it they spread out, so a long line stays cheap. */
const MOST_MARKS = 600

const same = (a: Point, b: Point): boolean => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6

export function path(points: readonly Point[]): Path {
  const pts = points.filter((p, i) => i === 0 || !same(p, points[i - 1] as Point))
  const at: number[] = [0]
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1] as Point, pts[i] as Point]
    at.push((at[i - 1] as number) + Math.hypot(b[0] - a[0], b[1] - a[1]))
  }
  return { pts, at, length: at[at.length - 1] ?? 0 }
}

/** A Catmull-Rom curve through the points; closed curves return to the first point. */
export function smooth(points: readonly Point[], closed = false, steps = 8): Point[] {
  const n = points.length
  if (n < 3) return [...points]
  const at = (i: number): Point => points[closed ? (i + n) % n : Math.min(n - 1, Math.max(0, i))] as Point
  const out: Point[] = []
  for (let i = 0; i < n - (closed ? 0 : 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    for (let s = 0; s < steps; s++) {
      const t = s / steps
      const f = (k: 0 | 1): number => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)
      out.push([f(0), f(1)])
    }
  }
  return [...out, at(closed ? 0 : n - 1)]
}

/** The segment holding distance `s`: the index of its end point. */
function segment(line: Path, s: number): number {
  let lo = 1
  let hi = line.at.length - 1
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if ((line.at[mid] as number) < s) lo = mid + 1
    else hi = mid
  }
  return lo
}

/** The place `s` units along the path; past either end, the end itself. */
export function station(line: Path, s: number): Station {
  const i = segment(line, s)
  const [a, b] = [line.pts[i - 1] as Point, line.pts[i] as Point]
  const [from, to] = [line.at[i - 1] as number, line.at[i] as number]
  const t = Math.min(1, Math.max(0, (s - from) / (to - from)))
  const [dx, dy] = [(b[0] - a[0]) / (to - from), (b[1] - a[1]) / (to - from)]
  return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], angle: (Math.atan2(dy, dx) * 180) / Math.PI, left: [dy, -dx] }
}

/** A point given relative to a station: `along` the direction of travel and `out` to its left. */
export const local = (at: Station, along: number, out: number): Point =>
  [at.p[0] - at.left[1] * along + at.left[0] * out, at.p[1] + at.left[0] * along + at.left[1] * out]

/** The part of the path between two distances. */
export function slice(line: Path, from: number, to: number): Point[] {
  const [a, b] = [Math.max(0, from), Math.min(line.length, to)]
  if (b <= a) return []
  const first = segment(line, a)
  const inner = line.pts.slice(line.at[first] === a ? first + 1 : first, segment(line, b))
  return [station(line, a).p, ...inner, station(line, b).p]
}

/** The path moved `out` units to its left; the distance may vary along it. */
export function offset(line: Path, out: number | ((s: number) => number)): Path {
  const by = typeof out === 'number' ? (): number => out : out
  return path(line.pts.map((p, i): Point => {
    const s = line.at[i] as number
    const [a, b] = [station(line, s).left, station(line, Math.min(line.length, s + 1e-3)).left]
    const [x, y] = [a[0] + b[0], a[1] + b[1]]
    const len = Math.hypot(x, y) || 1
    return [p[0] + (x / len) * by(s), p[1] + (y / len) * by(s)]
  }))
}

/** `step`, widened when the line would otherwise repeat more than `MOST_MARKS` times. */
export const spread = (length: number, step: number): number => Math.max(step, length / MOST_MARKS)

export type Span = readonly [number, number]

/** The stretches of a line of this length that lie outside the gaps. */
function outside(length: number, gaps: readonly Span[]): Span[] {
  const out: Span[] = []
  let from = 0
  for (const [a, b] of [...gaps].sort((x, y) => x[0] - y[0])) {
    if (a > from) out.push([from, Math.min(a, length)])
    from = Math.max(from, b)
  }
  if (from < length) out.push([from, length])
  return out
}

/**
 * The path as strokes, broken at the gaps. `dash` alternates drawn and empty lengths; each stretch
 * between gaps starts and ends on a dash.
 */
export function strokes(line: Path, dash: readonly number[] = [], gaps: readonly Span[] = []): Prim[] {
  const period = dash.reduce((a, b) => a + b, 0)
  return outside(line.length, gaps).flatMap(([from, to]) => {
    if (period === 0) return [poly(slice(line, from, to), false)]
    const first = dash[0] ?? 0
    const span = to - from
    // Whole periods plus a closing dash, stretched or squeezed to fit exactly.
    const periods = Math.max(0, Math.round((span - first) / spread(span, period)))
    const k = span / (periods * period + first)
    const out: Prim[] = []
    for (let i = 0; i <= periods; i++) {
      let s = from + i * period * k
      for (let j = 0; j < (i === periods ? 1 : dash.length); j += 2) {
        out.push(poly(slice(line, s, s + (dash[j] ?? 0) * k), false))
        s += ((dash[j] ?? 0) + (dash[j + 1] ?? 0)) * k
      }
    }
    return out
  })
}

/** The convex hull, clockwise on screen. */
export function hull(points: readonly Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]).filter((p, i, all) => i === 0 || !same(p, all[i - 1] as Point))
  if (sorted.length < 3) return sorted
  const half = (pts: readonly Point[]): Point[] => {
    const out: Point[] = []
    for (const p of pts) {
      while (out.length >= 2) {
        const [a, b] = [out[out.length - 2] as Point, out[out.length - 1] as Point]
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 1e-9) break
        out.pop()
      }
      out.push(p)
    }
    return out.slice(0, -1)
  }
  return [...half(sorted), ...half([...sorted].reverse())]
}

/** Centre of a closed outline: of its area, or of its points when it encloses none. */
export function centroid(points: readonly Point[]): Point {
  let [area, x, y] = [0, 0, 0]
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length] as Point
    const cross = p[0] * q[1] - q[0] * p[1]
    area += cross
    x += (p[0] + q[0]) * cross
    y += (p[1] + q[1]) * cross
  })
  if (Math.abs(area) > 1e-6) return [x / (3 * area), y / (3 * area)]
  const mean = (k: 0 | 1): number => points.reduce((sum, p) => sum + p[k], 0) / points.length
  return [mean(0), mean(1)]
}
