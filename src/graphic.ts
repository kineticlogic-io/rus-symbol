/** `Graphic`: a line or area drawn through projected map points. */

import { CATALOG, named, readCode, SUBUNITS } from './catalog'
import { bbox, type Ink, type Point, type Prim } from './geometry'
import { hull, path, smooth } from './path'
import { Drawing, moved, placeholder, unitLabel, type DrawingOptions } from './render'
import type { GraphicEntry } from './graphics'

export interface GraphicOptions extends DrawingOptions {
  /** Puts the enemy on the right of the line, walking from the first point to the last. Default `false` (left). */
  flip?: boolean
  /** Point symbol codes for the vehicles or weapons on it, in point order. One code repeats. Default: the equipment the source shows. */
  symbols?: readonly string[]
  /** Labels replacing the printed box, segment or barrage numbers, in order. */
  numbers?: readonly string[]
  /** Lettering on a command post flag placed with `symbols`. */
  inscription?: string
}

const graphics = new Map(CATALOG.filter(e => e.category === 'graphic').map(e => [e.code, e]))
const parse = (code: string) => readCode(code, graphics, e => e.ticks)

function usable(entry: GraphicEntry, points: readonly Point[]): boolean {
  if (points.length < entry.minPoints) return false
  const seen = new Set<string>()
  for (const p of points) {
    if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) return false
    const key = String(p[0]) + ',' + String(p[1])
    if (seen.has(key)) return false
    seen.add(key)
  }
  return entry.minPoints === 2 || hull(points).length >= 3
}

/** A map graphic anchored at the first projected pixel. */
export class Graphic extends Drawing<GraphicOptions> {
  private readonly parsed
  private readonly points: Point[]

  constructor(private readonly code: string, points: readonly Point[], options: GraphicOptions = {}) {
    super(options)
    this.parsed = parse(code)
    const origin = points[0]
    this.points = origin && this.parsed && usable(this.parsed.entry, points)
      ? points.map(([x, y]) => [x - origin[0], y - origin[1]]) : []
  }

  isValid(): boolean {
    return this.points.length > 0 && this.points.every(([x, y]) => Math.max(Math.abs(x), Math.abs(y)) < 1e90)
      && path(this.points).length > 1e-6
  }

  getMetadata() {
    const p = this.parsed
    const entry = p?.entry
    return {
      ...(p ? named(p.entry, p.subunit) : { code: this.code, name: 'Invalid graphic code', nameRu: 'Неверный код знака' }),
      valid: this.isValid(), category: entry?.category ?? null, subunit: p?.subunit ?? null,
      examples: entry?.examples ?? null, sources: entry?.sources ?? [], convention: entry?.convention ?? null,
      minPoints: entry?.minPoints ?? null,
    }
  }

  protected ink() {
    return this.parsed?.entry.ink ?? 'black'
  }

  // Even text and the contrasting front use the main side colour on enemy graphics.
  protected inkColor(ink: Ink | undefined) {
    return super.inkColor(this.options.side === 'enemy' ? undefined : ink)
  }

  protected compose(): Prim[] {
    if (!this.parsed || !this.isValid()) return placeholder()
    const { entry, subunit } = this.parsed
    const o = this.options
    const scale = this.scale()
    const points = this.points.map(([x, y]): Point => [x / scale, y / scale])
    const route = path(smooth(points, entry.minPoints === 3))
    if (!route.length) return placeholder()
    const label = unitLabel(o)
    const body = entry.draw({ points, route, side: o.flip ? -1 : 1, o, label, ticks: subunit ? SUBUNITS.indexOf(subunit) + 1 : 0 })
    if (label.length && !entry.inside) {
      const b = bbox(body, 0)
      body.push(...moved(label, b.x1 + 8, (b.y0 + b.y1) / 2))
    }
    return body
  }
}
