/**
 * `Symbol`: one Russian map symbol, drawn as SVG or on a canvas. The API mirrors milsymbol's
 * (`asSVG`, `asCanvas`, `getAnchor`, `getSize`, `isValid`) so it can stand in for it in map icon
 * pipelines.
 */

import { parseCode, SUBUNITS, type Branch, type CatalogEntry, type Category, type Subunit } from './catalog'
import { bbox, circle, drawCanvas, fmt, inked, line, mirrorY, poly, rotate, serifText, text, toSvgElements, type Box, type DrawStyle, type Ink, type Prim } from './geometry'
import type { Citation } from './sources'

/** Whose symbol it is, seen from the Russian side of the map. */
export type Side = 'own' | 'enemy'
export type ColorMode = 'light' | 'dark' | 'mono'
/** A ring around a weapon symbol: a battery (circle) or platoon (square) in firing position, or a target. */
export type Emplacement = 'battery' | 'platoon' | 'target'

export interface SymbolOptions {
  /** Width in pixels of a tank diamond; every symbol keeps its size relative to it. Default 40. */
  size?: number
  /** Line width in symbol units (the tank diamond is 48 units long). Default 2. */
  strokeWidth?: number
  /** `own` (Russian: red or black, as printed) or `enemy` (blue). Default `own`. */
  side?: Side
  /** `dark` ink for light backgrounds, `light` ink for dark ones, or `mono` black. Default `dark`. */
  colorMode?: ColorMode
  /** One colour for the whole symbol, overriding side and palette. */
  color?: string
  /** Width in symbol units of a contrasting outline under the symbol. Default 0 (none). */
  outlineWidth?: number
  /** Outline colour. Default `#FFFFFF`. */
  outlineColor?: string
  /** Heading in degrees true. Without it the symbol faces the way the source prints it. */
  direction?: number
  /** Ring the symbol as a battery or platoon in firing position, or as a target. */
  emplacement?: Emplacement
  /** Unit designation beside the symbol, e.g. `2 мср`. */
  designation?: string
  /** Time and date under the designation, e.g. `10.00 05.07`. */
  time?: string
  /** Lettering inside a command post flag, e.g. `5 мсд`. */
  inscription?: string
  /** Branch letter on an equipment base (`modern:base:…`). */
  branch?: Branch
  /** Font family for letters inside symbols. */
  fontFamily?: string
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

interface Palette { readonly red: string; readonly black: string; readonly blue: string }

/* eslint-disable no-restricted-syntax -- map symbol colours carry meaning, so they are the library's own and not theme tokens */
export const PALETTES: Readonly<Record<ColorMode, Palette>> = {
  dark: { red: '#E3151F', black: '#000000', blue: '#1F3FA6' },
  light: { red: '#FF6B6B', black: '#FFFFFF', blue: '#82AAFF' },
  mono: { red: '#000000', black: '#000000', blue: '#000000' },
}

/** Under a symbol's ink, for busy maps. */
const DEFAULT_OUTLINE = '#FFFFFF'
/* eslint-enable no-restricted-syntax */

const DEFAULT_FONT = 'Arial, Helvetica, sans-serif'
const TANK_LENGTH = 48
const LABEL = 13
/** Clear units around the drawing, so a map that rounds image sizes never trims an edge stroke. */
const MARGIN = 1

const SUBUNIT_RU: Readonly<Record<Subunit, string>> = { platoon: 'взвод', company: 'рота', battalion: 'батальон' }

/** Finite numbers only: a missing, NaN or infinite option falls back to its default. */
const num = (v: number | undefined, fallback: number, min = 0): number => (v !== undefined && Number.isFinite(v) && v >= min ? v : fallback)

const attr = (s: string): string => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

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

function ring(prims: readonly Prim[], kind: Emplacement): Prim[] {
  const b = bbox(prims, 0)
  const [cx, cy] = [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2]
  const [hw, hh] = [(b.x1 - b.x0) / 2, (b.y1 - b.y0) / 2]
  if (kind === 'platoon') {
    const h = Math.max(hw, hh) + 5
    return [poly([[cx - h, cy - h], [cx + h, cy - h], [cx + h, cy + h], [cx - h, cy + h]], true)]
  }
  const c = circle(cx, cy, Math.max(hw, hh, Math.hypot(hw, hh) * 0.85) + 5)
  return kind === 'target' ? inked('text', [c]) : [c]
}

/** The designation, or designation over time with a bar between them, right of the symbol (p. 396). */
function label(b: Box, o: SymbolOptions): Prim[] {
  const x = b.x1 + 6
  const y = (b.y0 + b.y1) / 2
  const t = (s: string, at: number): Prim => serifText(x, at, s, LABEL)
  const { designation: d, time } = o
  if (d && time) {
    const w = bbox([t(d, 0), t(time, 0)], 0)
    return inked('text', [t(d, y - 4), line(x, y, w.x1, y), t(time, y + 13)])
  }
  const s = d || time
  return s ? inked('text', [t(s, y + LABEL * 0.36)]) : []
}

const placeholder = (): Prim[] => [poly([[-17, -17], [17, -17], [17, 17], [-17, 17]], true), text(0, 8, '?', 22, 'middle')]

interface Layout { prims: Prim[]; box: Box; scale: number; pad: number }

export class Symbol {
  private readonly code: string
  private options: SymbolOptions
  private cache: Layout | null = null

  constructor(code: string, options: SymbolOptions = {}) {
    this.code = code
    this.options = { ...options }
  }

  isValid(): boolean {
    return parseCode(this.code) !== null
  }

  getOptions(): SymbolOptions {
    return { ...this.options }
  }

  setOptions(options: SymbolOptions): this {
    this.options = { ...this.options, ...options }
    this.cache = null
    return this
  }

  getMetadata(): SymbolMetadata {
    const p = parseCode(this.code)
    const e: CatalogEntry | undefined = p?.entry
    const unit = p?.subunit ?? null
    return {
      code: e ? e.code + (unit ? `:${unit}` : '') : this.code,
      valid: e !== undefined,
      name: e ? e.name + (unit ? `, ${unit}` : '') : 'Invalid symbol code',
      nameRu: e ? e.nameRu + (unit ? `, ${SUBUNIT_RU[unit]}` : '') : 'Неверный код знака',
      category: e?.category ?? null,
      subunit: unit,
      examples: e?.examples ?? null,
      sources: e?.sources ?? [],
      convention: e?.convention ?? null,
    }
  }

  /** Symbol size in pixels. */
  getSize(): { width: number; height: number } {
    const { box, scale, pad } = this.layout()
    return { width: (box.x1 - box.x0 + 2 * pad) * scale, height: (box.y1 - box.y0 + 2 * pad) * scale }
  }

  /** The plotted position, in pixels from the image's top-left corner: a flag's foot, or a symbol's centre. */
  getAnchor(): { x: number; y: number } {
    const { box, scale, pad } = this.layout()
    return { x: (pad - box.x0) * scale, y: (pad - box.y0) * scale }
  }

  /** The symbol's main colour. */
  getColor(): string {
    return this.inkColor(undefined)
  }

  asSVG(): string {
    const { prims, box, pad } = this.layout()
    const { width, height } = this.getSize()
    const vb = [box.x0 - pad, box.y0 - pad, box.x1 - box.x0 + 2 * pad, box.y1 - box.y0 + 2 * pad].map(fmt).join(' ')
    const groups = this.passes().map((s) => `<g stroke-width="${fmt(s.strokeWidth)}">${toSvgElements(prims, s)}</g>`).join('')
    return `<svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="${fmt(width)}" height="${fmt(height)}" viewBox="${vb}">`
      + `<g stroke-linecap="round" stroke-linejoin="round" font-family="${attr(this.options.fontFamily ?? DEFAULT_FONT)}">${groups}</g></svg>`
  }

  /** The SVG as a data URL, for map icon layers and `<img>` elements. */
  toDataURL(): string {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(this.asSVG())}`
  }

  /** Draws the symbol on a new canvas (browser only). `ratio` is the device pixel ratio. */
  asCanvas(ratio: number = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1): HTMLCanvasElement {
    const { prims, box, scale, pad } = this.layout()
    const { width, height } = this.getSize()
    const canvas = document.createElement('canvas')
    canvas.width = Math.ceil(width * ratio)
    canvas.height = Math.ceil(height * ratio)
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('rus-symbol: 2D canvas context unavailable')
    ctx.scale(scale * ratio, scale * ratio)
    ctx.translate(pad - box.x0, pad - box.y0)
    for (const s of this.passes()) drawCanvas(ctx, prims, s, this.options.fontFamily ?? DEFAULT_FONT)
    return canvas
  }

  private inkColor(ink: Ink | undefined): string {
    const o = this.options
    if (o.color) return attr(o.color)
    const p = PALETTES[o.colorMode ?? 'dark']
    if (ink === 'text') return p.black
    if (o.side === 'enemy') return p.blue
    return p[ink ?? parseCode(this.code)?.entry.ink ?? 'black']
  }

  /** The outline pass, when there is one, then the symbol itself. */
  private passes(): DrawStyle[] {
    const sw = num(this.options.strokeWidth, 2)
    const ow = num(this.options.outlineWidth, 0)
    const outline = attr(this.options.outlineColor ?? DEFAULT_OUTLINE)
    const main: DrawStyle = { color: (ink) => this.inkColor(ink), strokeWidth: sw }
    return ow > 0 ? [{ color: () => outline, strokeWidth: sw + 2 * ow, outline: true }, main] : [main]
  }

  private layout(): Layout {
    if (this.cache) return this.cache
    const o = this.options
    const parsed = parseCode(this.code)
    let prims: Prim[]
    if (!parsed) prims = placeholder()
    else {
      const { entry: e, subunit } = parsed
      prims = e.draw({ ...(o.inscription === undefined ? {} : { inscription: o.inscription }), ...(o.branch ? { branch: o.branch } : {}) })
      if (subunit && e.nose !== undefined) {
        const m = march(e.nose, subunit)
        prims = [...prims, ...(e.heading === 0 ? rotate(m, 90) : m)]
      }
      if (e.heading !== undefined && o.direction !== undefined && Number.isFinite(o.direction)) {
        const turn = (((o.direction - e.heading) % 360) + 360) % 360
        // Left-facing symbols turned to face right are flipped first, so a motorcycle stays on its wheels.
        prims = e.heading === 270 && turn > 90 && turn < 270 ? rotate(mirrorY(prims), turn) : rotate(prims, turn)
      }
      if (o.emplacement) prims = [...prims, ...ring(prims, o.emplacement)]
      prims = [...prims, ...label(bbox(prims, 0), o)]
    }
    const sw = num(o.strokeWidth, 2)
    const ow = num(o.outlineWidth, 0)
    this.cache = { prims, box: bbox(prims, 0), scale: num(o.size, 40, 1) / TANK_LENGTH, pad: sw / 2 + ow + MARGIN }
    return this.cache
  }
}
