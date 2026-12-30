/**
 * The shapes of lines and areas. Each function takes a `Plot` and returns primitives in symbol
 * units, with the route's first point at the origin.
 */

import { arc, bbox, circle, dot, head, inked, line, place, poly, serifText, type Point, type Prim } from './geometry'
import type { GraphicOptions } from './graphic'
import { centroid, hull, local, offset, path, slice, smooth, spread, station, strokes, type Path, type Span, type Station } from './path'
import { moved } from './render'
import { symbolBody } from './symbol'

export interface Plot {
  points: Point[]
  /** The smoothed line through `points`, closed for an area. */
  route: Path
  /** Which side the enemy is on: 1 = left of travel, -1 = right. */
  side: number
  /** Arrow ticks the code's subunit asks for, 0 when it has none. */
  ticks: number
  o: GraphicOptions
  label: Prim[]
}

const join = (a: Point, b: Point) => line(...a, ...b)
const at = (r: Path, fraction: number) => station(r, r.length * fraction)
const cap = (s: Station, half = 4) => join(local(s, 0, -half), local(s, 0, half))
const caps = (r: Path) => [cap(at(r, 0)), cap(at(r, 1))]
const thin = (prims: Prim[]) => prims.map(p => ({ ...p, weight: 0.55 }))
const cross = (s: Station, k: number) => [-k, k].map(y => join(local(s, -k, y), local(s, k, -y)))
const gaps = (centres: number[], half: number): Span[] => centres.map(c => [c - half, c + half])
const thirds = (r: Path) => gaps([r.length / 3, r.length * 2 / 3], 5)
const count = (r: Path, step: number) => Math.max(1, Math.round(r.length / spread(r.length, step)))
const series = (n: number, draw: (i: number) => Prim[]) => Array.from({ length: n }, (_, i) => draw(i)).flat()

function centred(prims: Prim[], [x, y]: Point, k = 1): Prim[] {
  const b = bbox(prims, 0)
  return place(prims, k, x - k * (b.x0 + b.x1) / 2, y - k * (b.y0 + b.y1) / 2)
}

function glyph(o: GraphicOptions, i: number, fallback: string, p: Point, direction?: number, k = 0.68) {
  const code = o.symbols?.[i] ?? o.symbols?.[0] ?? 'modern:' + fallback
  const body = symbolBody(code, direction, o.inscription ? { inscription: o.inscription } : {})
  return centred(body ?? symbolBody('modern:' + fallback, direction) ?? [], p, k)
}

export function boundary({ route: r, side }: Plot, dash: number[]) {
  const a = at(r, 0)
  const b = at(r, 1)
  return [...strokes(r, dash), arc(...local(a, -10, 0), 10, a.angle, a.angle + side * 180),
    arc(...local(b, 10, 0), 10, b.angle + 180, b.angle + 180 + side * 180)]
}

export function occupied({ route, points, o, label }: Plot, dash: number[], landing = false) {
  const c = centroid(points)
  const outline = strokes(route, dash)
  if (!landing && !o.symbols?.length) return [...outline, ...centred(label, c)]
  const body = glyph(o, 0, landing ? 'helicopter' : 'ifv', [0, 0])
  const b = bbox(body, 0)
  if (o.symbols?.[0]?.startsWith('modern:cp:') && label.length) {
    return [...outline, ...centred(body, [c[0] - 20, c[1] - 16]), ...centred(label, [c[0] + 8, c[1] + 19])]
  }
  return [...outline, ...centred([...body, ...moved(label, b.x1 + 9, 0)], c)]
}

export function batteries({ points, o, label }: Plot, weapon: string) {
  const rim = hull(points)
  const out = centred(label, centroid(rim))
  const radius = 17
  rim.forEach((p, i) => {
    const edge = path([p, rim[(i + 1) % rim.length] as Point])
    if (edge.length) out.push(...strokes(offset(edge, radius)))
  })
  points.forEach((p, i) => out.push(circle(...p, radius), ...glyph(o, i, weapon, p, undefined, 0.55)))
  return out
}

export function group({ points, route, o, label }: Plot) {
  const [x, y] = centroid(points)
  const b = bbox(strokes(route), 0)
  const top = (b.y0 + y) / 2
  const bottom = (b.y1 + y) / 2
  const out = [...glyph(o, 0, 'sp-gun', [x, top]), ...glyph(o, 1, 'mlrs', [x, bottom]), ...centred(label, [x, y])]
  // Leave the centre strip clear for the designation and time.
  const gap = label.length ? 19 : 0
  for (const p of [route, path(smooth([[x, top + 10], [x + 9, top + 17], [x, bottom - 11]]))]) {
    const cuts: Span[] = []
    p.pts.forEach((q, i) => {
      const prev = p.pts[i - 1]
      if (!prev || !gap) return
      const dy = q[1] - prev[1]
      const a = p.at[i - 1] as number
      const b = p.at[i] as number
      if (!dy) {
        if (Math.abs(q[1] - y) < gap) cuts.push([a, b])
        return
      }
      const mid = a + (b - a) * (y - prev[1]) / dy
      const half = gap * (b - a) / Math.abs(dy)
      if (mid + half > a && mid - half < b) cuts.push([Math.max(a, mid - half), Math.min(b, mid + half)])
    })
    out.push(...strokes(p, [], cuts))
  }
  return out
}

function vehicles({ route: r, side, o }: Plot, defaults: string[]) {
  const positions = defaults.map((_, i) => r.length * (i ? 0.82 : 0.18))
  const bodies = defaults.flatMap((code, i) => {
    const s = station(r, positions[i] as number)
    return glyph(o, i, code, s.p, s.angle + (side < 0 ? 180 : 0))
  })
  return { bodies, cuts: gaps(positions, 9) }
}

export function front(p: Plot, kind: 'defense' | 'tanks' | 'order' | 'reserve' | 'antitank' | 'dismounted' | 'riders') {
  const { route: r, side } = p
  const defense = kind === 'defense' || kind === 'tanks'
  const foot = kind === 'dismounted' || kind === 'riders'
  const black = kind === 'reserve' || kind === 'antitank'
  const defaults = { defense: [], tanks: ['tank', 'tank'], order: ['ifv', 'ifv'], reserve: ['atgm:vehicle', 'at-gun:vehicle'],
    antitank: ['at-gun:100', 'atgm:portable'], dismounted: [], riders: ['tank', 'tank'] }
  const { bodies, cuts } = vehicles(p, defaults[kind])
  if (kind === 'defense') cuts.push(...thirds(r))
  const out = [...bodies, ...strokes(r, defense || black ? [] : [9, 8], cuts)]
  if (!defense) out.push(...caps(r))
  if (defense || foot) {
    const n = count(r, 5)
    for (let i = 0; i <= n; i++) {
      const d = r.length * i / n
      if (cuts.some(([a, b]) => d >= a && d <= b) || (foot && Math.min(d, r.length - d) > 10)) continue
      const s = station(r, d)
      out.push(join(s.p, local(s, 0, side * 4)))
    }
  }
  if (defense) {
    // Use the chord so small bends in the front cannot fold the rear arc.
    const chord = path([at(r, 0).p, at(r, 1).p])
    if (!chord.length) return out
    const depth = -side * r.length * 0.65
    const rear = Array.from({ length: 25 }, (_, i) => {
      const angle = Math.PI * i / 24
      return local(at(chord, (1 - Math.cos(angle)) / 2), 0, depth * Math.sin(angle))
    })
    out.push(...thin([poly(rear, false)]))
  }
  return out
}

export function loop({ route: r, side }: Plot, withdrawal: boolean) {
  const s = at(r, 0.5)
  const coords: Point[] = withdrawal ? [[0, 0], [-4, 13], [7, 14], [9, 1], [0, -12], [-2, -24]]
    : [[-6, 0], [-4, 12], [5, 17], [13, 12], [16, 1]]
  const curve = path(smooth(coords.map(([a, b]) => local(s, a, b * side))))
  return [...strokes(r), ...arrow(curve)]
}

export function arrow(r: Path, dash: number[] = []) {
  if (!r.length) return []
  const end = at(r, 1)
  return [...strokes(r, dash), head(...end.p, end.angle, 11)]
}

export function fronts({ route, side }: Plot) {
  return [...strokes(route), ...inked('opponent', strokes(offset(route, side * 14)))]
}

export function field({ route }: Plot, extra: boolean) {
  return [dot(...at(route, 0).p, 3.5), ...arrow(route, extra ? [6, 6] : [])]
}

export function range({ route: r, side }: Plot, kind: 'at' | 'tank' | 'bmp' | 'small') {
  const n = count(r, 35)
  const centres = Array.from({ length: n }, (_, i) => (i + 0.5) * r.length / n)
  return [...strokes(r, [], gaps(centres, 7)), ...centres.flatMap(d => {
    const s = station(r, d)
    const end = local(s, 0, 5 * side)
    if (kind === 'at') return [poly([local(s, -4, -4 * side), end, local(s, 4, -4 * side)], false)]
    if (kind === 'bmp') return cross(s, 4)
    return kind === 'tank' ? [cap(s, 5)] : [cap(s, 5),
      join(local(s, -4, -5 * side), local(s, 4, -5 * side))]
  })]
}

function box(s: Station, w: number, h: number) {
  return poly([local(s, -w, h), local(s, w, h), local(s, w, -h), local(s, -w, -h)], true)
}

function numberAt(o: GraphicOptions, i: number, p: Point, first = 1) {
  return inked('text', centred([serifText(0, 0, o.numbers?.[i] ?? String(i + first), 14)], p))
}

export function row({ route: r, o, side }: Plot, grenade: boolean) {
  const out = grenade ? [...caps(r), ...strokes(r)] : [...strokes(offset(r, 12)), ...strokes(offset(r, -12))]
  for (let i = 0; i <= 3; i++) {
    const s = at(r, i / 3)
    if (!grenade) out.push(cap(s, 12))
    else if (i && i < 3) out.push(join(s.p, local(s, 0, -side * 4)))
    if (i < 3) out.push(...numberAt(o, i, local(at(r, (i + 0.5) / 3), 0, grenade ? -side * 13 : 0)))
  }
  return out
}

export function concentration({ route: r }: Plot, square: boolean) {
  const w = r.length / 2
  return [box(at(r, 0.5), w, square ? w : w / 2)]
}

export function successive({ route: r, side, o, label }: Plot) {
  const centres = [1, 3, 5].map(n => n * r.length / 6)
  const out = [...caps(r), ...strokes(r, [4, 6], gaps(centres, 12))]
  centres.forEach((c, i) => {
    const s = station(r, c)
    out.push(box(s, 12, 6), ...numberAt(o, i, local(s, 0, side * 27), 101))
  })
  return [...out, ...centred(label, local(at(r, 0), -19, 0))]
}

export function barrage({ route: r, o, side }: Plot, moving: boolean) {
  const n = moving ? 4 : 3
  const out = series(n, i => {
    const s = at(r, i / (n - 1))
    return [cap(s, 20), ...numberAt(o, i, local(s, 0, -side * 31))]
  })
  for (const d of [-20, 20]) {
    const rail = offset(r, d)
    const a = local(at(r, 0), -10, d)
    const b = local(at(r, 1), moving ? 22 : 10, d)
    if (!rail.length) continue
    out.push(...strokes(rail), join(at(rail, 1).p, b))
    if (moving) out.push(head(...b, at(r, 1).angle, 10))
    else out.push(join(a, at(rail, 0).p))
  }
  return out
}

export function targets({ route, points, o }: Plot) {
  const [x, y] = centroid(points)
  const positions = [[-25, -13, 7, 11], [-2, -15, 11, 11], [-20, 12, 12, 9], [7, 15, 8, 11], [29, 3, 7, 12]] as const
  return [...strokes(route), ...positions.flatMap(([dx, dy, w, h], i) => {
    const p: Point = [x + dx, y + dy]
    return [box({ p, angle: 0, left: [0, -1] }, w, h), ...numberAt(o, i, p)]
  })]
}

export function starting({ route }: Plot, solid = false) {
  return [...caps(route), ...strokes(route, solid ? [] : [20, 6])]
}

export function task(p: Plot, kind: 'attack' | 'tank' | 'immediate' | 'subsequent' | 'columns' | 'movement', defaultTicks = 0) {
  const { route: r, side, ticks, o } = p
  const columns = kind === 'columns'
  const objective = kind === 'immediate' || kind === 'subsequent'
  const codes = kind === 'tank' ? ['tank', 'tank'] : objective && o.symbols?.length ? ['ifv', 'ifv'] : []
  const { bodies, cuts } = vehicles(p, codes)
  if (kind === 'attack') cuts.push(...thirds(r))
  const dash = objective ? [8, 9] : columns ? [20, 6] : []
  const out = [...bodies, ...strokes(r, dash, cuts)]
  if (columns) out.push(...caps(r))
  if (kind === 'subsequent') out.push(...strokes(offset(r, -side * 5), dash, cuts))
  const s = at(r, 0.5)
  const n = ticks || defaultTicks
  const tip = local(s, 0, side * ((columns ? 4 : 16) + n * 4))
  out.push(join(s.p, tip))
  if (!columns) out.push(head(...tip, s.angle - side * 90, 10))
  return [...out, ...series(n, i => [join(local(s, -5, side * (5 + i * 4)), local(s, 5, side * (5 + i * 4)))])]
}

export function further({ route: r }: Plot) {
  const tip = at(r, 1)
  const len = Math.min(36, r.length * 0.4)
  const shaft = path(slice(r, 0, r.length - len))
  if (!shaft.length) return arrow(r)
  const end = at(r, 1 - len / r.length)
  return [-1, 1].flatMap(sign => {
    const edge = offset(shaft, d => sign * (22 - 14 * d / shaft.length))
    if (!edge.length) return []
    const corner = local(end, 0, sign * 15)
    return [...strokes(edge, [19, 9]), join(at(edge, 1).p, corner), join(corner, tip.p)]
  })
}

export function breakout({ route: r, side }: Plot) {
  const out = inked('opponent', strokes(r, [12, 5]))
  for (const sign of [-1, 1]) {
    const s = at(r, sign < 0 ? 0.25 : 0.75)
    const edge = path([local(s, sign * 16, side * 48), local(s, 0, -side * 5)])
    out.push(...strokes(edge))
    for (let i = 1; i <= 7; i++) {
      const t = at(edge, i / 9)
      out.push(...thin([join(t.p, local(t, -2, sign * side * 6))]))
    }
    // The flank ends in a short hook past the blue front.
    const inner = at(edge, 1)
    out.push(join(inner.p, local(inner, -3, sign * side * 8)))
  }
  for (const f of [0, 0.1, 0.2, 0.42, 0.58, 0.8, 0.9, 1]) {
    const t = at(r, f)
    out.push(...inked('opponent', [join(t.p, local(t, 0, -side * 4))]))
  }
  return out
}

export function movement(p: Plot, kind: 'single' | 'double' | 'dots' | 'crosses') {
  const { route: r, side, label } = p
  const out = task(p, 'movement')
  if (kind === 'double') out.push(...strokes(offset(r, -side * 5)))
  if (kind === 'dots' || kind === 'crosses') {
    const n = count(r, kind === 'dots' ? 18 : 10)
    for (let i = 0; i <= n; i++) {
      const s = at(r, i / n)
      const pos = local(s, 0, -side * 5)
      out.push(...(kind === 'dots' ? [dot(...pos, 1)] : thin(cross({ ...s, p: pos }, 2))))
    }
  }
  return [...out, ...centred(label, local(at(r, 0), -17, 0))]
}
