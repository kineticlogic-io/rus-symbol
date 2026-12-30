/**
 * What symbols and graphics share: the options that style them, the palettes, unit labels, and
 * `Drawing`, which turns their primitives into SVG or canvas.
 */

import { bbox, drawCanvas, fmt, inked, line, place, poly, serifText, text, toSvgElements, type Box, type DrawStyle, type Ink, type Prim } from './geometry'

/** Whose symbol it is, seen from the Russian side of the map. */
export type Side = 'own' | 'enemy'
export type ColorMode = 'light' | 'dark' | 'mono'

export interface DrawingOptions {
  /** Width in pixels of a tank diamond; every symbol keeps its size relative to it. Default 40. */
  size?: number
  /** Line width in symbol units (the tank diamond is 48 units long). Default 2. */
  strokeWidth?: number
  /** `own` (Russian: red or black, as printed) or `enemy` (blue). Default `own`. */
  side?: Side
  /** `dark` ink for light backgrounds, `light` ink for dark ones, or `mono` black. Default `dark`. */
  colorMode?: ColorMode
  /** One colour for the whole drawing, overriding side and palette. */
  color?: string
  /** Width in symbol units of a contrasting outline under the drawing. Default 0 (none). */
  outlineWidth?: number
  /** Outline colour. Default `#FFFFFF`. */
  outlineColor?: string
  /** Unit designation beside or inside it, e.g. `2 мср`. */
  designation?: string
  /** Time and date under the designation, e.g. `10.00 05.07`. */
  time?: string
  /** Font family for letters inside symbols. */
  fontFamily?: string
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

/** Finite numbers only: a missing, NaN or infinite option falls back to its default. */
const num = (v: number | undefined, fallback: number, min = 0): number => (v !== undefined && Number.isFinite(v) && v >= min ? v : fallback)

const attr = (s: string): string => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/**
 * The designation, or designation over time with a bar between them (p. 396), starting at x = 0 and
 * centred on y = 0. Empty when there is neither.
 */
export function unitLabel({ designation, time }: DrawingOptions): Prim[] {
  const t = (s: string, at: number): Prim => serifText(0, at, s, LABEL)
  if (designation && time) {
    const width = bbox([t(designation, 0), t(time, 0)], 0).x1
    return inked('text', [t(designation, -4), line(0, 0, width, 0), t(time, 13)])
  }
  const s = designation || time
  return s ? inked('text', [t(s, LABEL * 0.36)]) : []
}

/** Drawn for a code or points that make no symbol. */
export const placeholder = (): Prim[] => [poly([[-17, -17], [17, -17], [17, 17], [-17, 17]], true), text(0, 8, '?', 22, 'middle')]

interface Layout { prims: readonly Prim[]; box: Box; scale: number; pad: number }

export abstract class Drawing<O extends DrawingOptions> {
  protected options: O
  private cache: Layout | null = null

  constructor(options: O) {
    this.options = { ...options }
  }

  /** The drawing's primitives in symbol units, around its anchor. */
  protected abstract compose(): readonly Prim[]

  /** The ink of every primitive that names none. */
  protected abstract ink(): 'red' | 'black'

  getOptions(): O {
    return { ...this.options }
  }

  setOptions(options: Partial<O>): this {
    this.options = { ...this.options, ...options }
    this.cache = null
    return this
  }

  /** Image size in pixels. */
  getSize(): { width: number; height: number } {
    const { box, scale, pad } = this.layout()
    return { width: (box.x1 - box.x0 + 2 * pad) * scale, height: (box.y1 - box.y0 + 2 * pad) * scale }
  }

  /** The plotted position, in pixels from the image's top-left corner. */
  getAnchor(): { x: number; y: number } {
    const { box, scale, pad } = this.layout()
    return { x: (pad - box.x0) * scale, y: (pad - box.y0) * scale }
  }

  /** The main colour. */
  getColor(): string {
    return this.inkColor(undefined)
  }

  asSVG(): string {
    const { prims, box, pad } = this.layout()
    const { width, height } = this.getSize()
    const vb = [box.x0 - pad, box.y0 - pad, box.x1 - box.x0 + 2 * pad, box.y1 - box.y0 + 2 * pad].map(fmt).join(' ')
    const groups = this.passes().map((s) => `<g stroke-width="${fmt(s.strokeWidth + 2 * s.halo)}">${toSvgElements(prims, s)}</g>`).join('')
    return `<svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="${fmt(width)}" height="${fmt(height)}" viewBox="${vb}">`
      + `<g stroke-linecap="round" stroke-linejoin="round" font-family="${attr(this.options.fontFamily ?? DEFAULT_FONT)}">${groups}</g></svg>`
  }

  /** The SVG as a data URL, for map icon layers and `<img>` elements. */
  toDataURL(): string {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(this.asSVG())}`
  }

  /** Draws on a new canvas (browser only). `ratio` is the device pixel ratio. */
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

  /** Pixels per symbol unit. */
  protected scale(): number {
    return num(this.options.size, 40, 1) / TANK_LENGTH
  }

  protected inkColor(ink: Ink | undefined): string {
    const { color, colorMode, side } = this.options
    if (color) return attr(color)
    const p = PALETTES[colorMode ?? 'dark']
    if (ink === 'text') return p.black
    if (ink === 'opponent') return side === 'enemy' ? p.red : p.blue
    return side === 'enemy' ? p.blue : p[ink ?? this.ink()]
  }

  /** The outline pass, when there is one, then the drawing itself. */
  private passes(): DrawStyle[] {
    const strokeWidth = num(this.options.strokeWidth, 2)
    const halo = num(this.options.outlineWidth, 0)
    const outline = attr(this.options.outlineColor ?? DEFAULT_OUTLINE)
    const main: DrawStyle = { color: (ink) => this.inkColor(ink), strokeWidth, halo: 0 }
    return halo > 0 ? [{ color: () => outline, strokeWidth, halo, outline: true }, main] : [main]
  }

  private layout(): Layout {
    if (this.cache) return this.cache
    const prims = this.compose()
    const pad = num(this.options.strokeWidth, 2) / 2 + num(this.options.outlineWidth, 0) + MARGIN
    this.cache = { prims, box: bbox(prims, 0), scale: this.scale(), pad }
    return this.cache
  }
}

/** Moves primitives without scaling them. */
export const moved = (prims: readonly Prim[], dx: number, dy: number): Prim[] => place(prims, 1, dx, dy)
