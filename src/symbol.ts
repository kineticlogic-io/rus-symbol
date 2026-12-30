/**
 * `Symbol`: one Russian map symbol, drawn as SVG or on a canvas. The API mirrors milsymbol's
 * (`asSVG`, `asCanvas`, `getAnchor`, `getSize`, `isValid`) so it can stand in for it in map icon
 * pipelines.
 */

import { named, parseCode, SUBUNITS, type Branch, type Category, type DrawOptions, type Subunit } from './catalog'
import { bbox, circle, inked, line, mirrorY, poly, rotate, type Point, type Prim } from './geometry'
import { Drawing, moved, placeholder, unitLabel, type DrawingOptions } from './render'
import type { Citation } from './sources'

/** A ring around a weapon symbol: a battery (circle) or platoon (square) in firing position, or a target. */
export type Emplacement = 'battery' | 'platoon' | 'target'

export interface SymbolOptions extends DrawingOptions {
  /** Heading in degrees true. Without it the symbol faces the way the source prints it. */
  direction?: number
  /** Ring the symbol as a battery or platoon in firing position, or as a target. */
  emplacement?: Emplacement
  /** Lettering inside a command post flag, e.g. `5 мсд`. */
  inscription?: string
  /** Branch letter on an equipment base (`modern:base:…`). */
  branch?: Branch
}

export interface SymbolMetadata {
  code: string
  valid: boolean
  name: string
  nameRu: string
  category: Category | null
  subunit: Subunit | null
  examples: string | null
  sources: readonly Citation[]
  convention: string | null
}

/** Subunit ticks ahead of a left-facing vehicle whose nose is at -nose (pp. 392, 394). */
function march(nose: number, subunit: Subunit): Prim[] {
  const n = SUBUNITS.indexOf(subunit) + 1
  const len = 9 + n * 3
  const mid = -nose - len / 2
  return [line(-nose, 0, -nose - len, 0), ...Array.from({ length: n }, (_, i) => {
    const x = mid + (i - (n - 1) / 2) * 4.4
    return line(x, -7.5, x, 7.5)
  })]
}

/** The circle drawn round a symbol in firing position: its centre and radius. */
export function ringOf(prims: readonly Prim[]): { centre: Point; r: number } {
  const b = bbox(prims, 0)
  const [hw, hh] = [(b.x1 - b.x0) / 2, (b.y1 - b.y0) / 2]
  return { centre: [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2], r: Math.max(hw, hh, Math.hypot(hw, hh) * 0.85) + 5 }
}

function ring(prims: readonly Prim[], kind: Emplacement): Prim[] {
  const { centre: [cx, cy], r } = ringOf(prims)
  if (kind === 'platoon') {
    const b = bbox(prims, 0)
    const h = Math.max(b.x1 - b.x0, b.y1 - b.y0) / 2 + 5
    return [poly([[cx - h, cy - h], [cx + h, cy - h], [cx + h, cy + h], [cx - h, cy + h]], true)]
  }
  const c = circle(cx, cy, r)
  return kind === 'target' ? inked('text', [c]) : [c]
}

/** A symbol's own drawing, with its subunit ticks, turned to `direction`; `null` for an unknown code. */
export function symbolBody(code: string, direction?: number, o: DrawOptions = {}): Prim[] | null {
  const parsed = parseCode(code)
  if (!parsed) return null
  const { entry: e, subunit } = parsed
  let prims = e.draw(o)
  if (subunit && e.nose !== undefined) {
    const m = march(e.nose, subunit)
    prims = [...prims, ...(e.heading === 0 ? rotate(m, 90) : m)]
  }
  if (e.heading === undefined || direction === undefined || !Number.isFinite(direction)) return prims
  const turn = (((direction - e.heading) % 360) + 360) % 360
  // Left-facing symbols turned to face right are flipped first, so a motorcycle stays on its wheels.
  return e.heading === 270 && turn > 90 && turn < 270 ? rotate(mirrorY(prims), turn) : rotate(prims, turn)
}

/** One symbol. Its anchor is a flag's foot, or the centre of anything else. */
export class Symbol extends Drawing<SymbolOptions> {
  private readonly code: string

  constructor(code: string, options: SymbolOptions = {}) {
    super(options)
    this.code = code
  }

  isValid(): boolean {
    return parseCode(this.code) !== null
  }

  getMetadata(): SymbolMetadata {
    const p = parseCode(this.code)
    const e = p?.entry
    const names = p ? named(p.entry, p.subunit) : { code: this.code, name: 'Invalid symbol code', nameRu: 'Неверный код знака' }
    return {
      ...names,
      valid: e !== undefined,
      category: e?.category ?? null,
      subunit: p?.subunit ?? null,
      examples: e?.examples ?? null,
      sources: e?.sources ?? [],
      convention: e?.convention ?? null,
    }
  }

  protected ink(): 'red' | 'black' {
    return parseCode(this.code)?.entry.ink ?? 'black'
  }

  protected compose(): readonly Prim[] {
    const o = this.options
    const body = symbolBody(this.code, o.direction, { ...(o.inscription === undefined ? {} : { inscription: o.inscription }), ...(o.branch ? { branch: o.branch } : {}) })
    if (!body) return placeholder()
    const prims = o.emplacement ? [...body, ...ring(body, o.emplacement)] : body
    const b = bbox(prims, 0)
    return [...prims, ...moved(unitLabel(o), b.x1 + 6, (b.y0 + b.y1) / 2)]
  }
}
