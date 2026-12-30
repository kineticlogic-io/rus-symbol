/**
 * The overview's battle map, as a MapLibre style for stareSDK's MapView: an invented map sheet with
 * a motorized rifle battalion attacking west. Terrain and symbols are drawn into one image laid over
 * the map, because MapView draws its own points as dots. The ground, places and units are fictional.
 */

import type { CanvasSourceSpecification, StyleSpecification } from 'maplibre-gl'
import { Symbol, type SymbolOptions } from '../../src/index'

/** The sheet, in kilometres, and the overlay's pixels per kilometre. */
const W = 13
const H = 7
const K = 180
const DEG = 1 / 111.32

/** The sheet sits on the equator, in open ocean, so it matches no real ground. */
const lonLat = (x: number, y: number): [number, number] => [-30 + x * DEG, (H / 2 - y) * DEG]

/** The camera's extent. */
export const PLOT_EXTENT: [number, number][] = [lonLat(0.1, 0.1), lonLat(W - 0.1, H - 0.1)]

/* eslint-disable no-restricted-syntax -- map colours carry meaning, are the same in every theme, and are drawn into an SVG image that cannot read CSS variables */
const SHEET = { paper: '#F8F5E8', grid: '#E2DEC8', wood: '#CFE0B4', water: '#8FBFD6', road: '#D9A866', contour: '#D8BE94', buildings: '#3A3A30' }
/* eslint-enable no-restricted-syntax */

type P = readonly [number, number]
const n = (v: number) => (v * K).toFixed(0)

/** A smooth path through points given in kilometres. */
function curve(pts: readonly P[], closed = false): string {
  const at = (i: number): P => pts[closed ? (i + pts.length) % pts.length : Math.min(pts.length - 1, Math.max(0, i))] as P
  let d = `M${n(at(0)[0])} ${n(at(0)[1])}`
  for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`
  }
  return closed ? `${d}Z` : d
}

/** An uneven closed outline around a centre. */
const blob = (x: number, y: number, rx: number, ry: number, seed: number): P[] =>
  Array.from({ length: 11 }, (_, i): P => {
    const a = (i / 11) * Math.PI * 2
    const r = 1 + 0.16 * Math.sin(seed + i * 2.3) + 0.08 * Math.cos(seed * 3 + i * 4.1)
    return [x + rx * r * Math.cos(a), y + ry * r * Math.sin(a)]
  })

const WOODS = [blob(2.6, 0.9, 1.5, 0.55, 1), blob(6.6, 6.1, 1.5, 0.55, 2), blob(10.6, 0.8, 1.3, 0.5, 4), blob(1, 5.9, 0.8, 0.7, 5)]
const HILLS: ReadonlyArray<readonly [number, number, number, number, number]> = [[3, 3.6, 1.7, 1.2, 3], [8.3, 1.9, 1.5, 0.75, 6], [11.4, 5.4, 1.2, 0.9, 7]]

function terrain(c: typeof SHEET): string {
  const line = (d: string, stroke: string, width: number, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"${extra}/>`
  let out = `<rect width="${W * K}" height="${H * K}" fill="${c.paper}"/>`
  for (let x = 1; x < W; x++) out += line(`M${n(x)} 0V${H * K}`, c.grid, 1.5)
  for (let y = 1; y < H; y++) out += line(`M0 ${n(y)}H${W * K}`, c.grid, 1.5)
  for (const w of WOODS) out += `<path d="${curve(w, true)}" fill="${c.wood}"/>`
  for (const [x, y, rx, ry, s] of HILLS) for (const k of [1, 0.68, 0.36]) out += line(curve(blob(x, y, rx * k, ry * k, s), true), c.contour, 2)
  out += line(curve([[5.1, -0.1], [5.4, 1.2], [5, 2.6], [5.5, 4], [5, 5.4], [5.2, 7.1]]), c.water, 9)
  out += line(curve([[-0.1, 4.6], [2.4, 4.9], [5.25, 4.5], [8, 4.1], [10.4, 3.4], [13.1, 3.1]]), c.road, 7)
  out += line(curve([[10.4, 3.4], [9.8, 5], [9.3, 7.1]]), c.road, 4)
  for (const [x, y] of [[10.05, 3.65], [10.3, 3.8], [10.65, 3.65], [10.75, 3.05], [10.45, 2.95]] as P[]) out += `<rect x="${n(x)}" y="${n(y)}" width="${n(0.16)}" height="${n(0.1)}" fill="${c.buildings}" opacity="0.55"/>`
  return out
}

interface Unit extends SymbolOptions { code: string; x: number; y: number }

const OWN: Unit[] = [
  { code: 'modern:tank:company', x: 6.7, y: 1.7, direction: 262, designation: '1 тр' },
  { code: 'modern:ifv:company', x: 6.9, y: 2.75, direction: 268, designation: '1 мср' },
  { code: 'modern:ifv:company', x: 6.8, y: 3.75, direction: 270, designation: '2 мср' },
  { code: 'modern:ifv:company', x: 7.2, y: 4.95, direction: 276, designation: '3 мср' },
  { code: 'modern:recon:brm', x: 5.9, y: 5.35, direction: 285 },
  { code: 'modern:cp:battalion', x: 8.6, y: 3.4, inscription: '1', designation: '1 мсб' },
  { code: 'modern:sp-gun:155', x: 9.3, y: 1.5, emplacement: 'battery' },
  { code: 'modern:sp-gun:155', x: 10.3, y: 2.1, emplacement: 'battery', designation: '1 садн' },
  { code: 'modern:sam:gun-missile', x: 9.1, y: 5.5 },
  { code: 'modern:cp:brigade', x: 11.5, y: 2.9, inscription: '4 мсбр' },
  { code: 'modern:mlrs', x: 12, y: 1.2, direction: 265 },
  { code: 'modern:truck:ambulance', x: 10.5, y: 4.6, direction: 280 },
  { code: 'modern:helicopter:combat', x: 8.3, y: 6.2, designation: '6.40' },
  { code: 'modern:uav:short', x: 4.2, y: 1.2 },
]
const ENEMY: Unit[] = [
  { code: 'modern:position:tank', x: 3.7, y: 2.1, direction: 88 },
  { code: 'modern:position:apc', x: 3.9, y: 3.3, direction: 92 },
  { code: 'modern:position:apc', x: 3.6, y: 5.3, direction: 84 },
  { code: 'modern:atgm:portable', x: 4.2, y: 4.25, direction: 85 },
  { code: 'modern:cp:battalion', x: 1.9, y: 4, designation: '2 мпб' },
  { code: 'modern:mortar:large', x: 1.6, y: 2.7, direction: 90, emplacement: 'platoon' },
  { code: 'modern:gun:155', x: 0.8, y: 1.9, direction: 90, emplacement: 'target', designation: '28' },
]

function overlaySvg(style: SymbolOptions, c: typeof SHEET): string {
  const draw = (side: 'own' | 'enemy') => ({ code, x, y, ...o }: Unit) => {
    const s = new Symbol(code, { size: 104, outlineWidth: 2.5, outlineColor: c.paper, side, ...o, ...style })
    const a = s.getAnchor()
    return `<g transform="translate(${(x * K - a.x).toFixed(1)} ${(y * K - a.y).toFixed(1)})">${s.asSVG()}</g>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W * K}" height="${H * K}" viewBox="0 0 ${W * K} ${H * K}">`
    + `${terrain(c)}${ENEMY.map(draw('enemy')).join('')}${OWN.map(draw('own')).join('')}</svg>`
}

const CANVAS_ID = 'rus-plot-overlay'

/**
 * Draws the overlay SVG into a hidden canvas that the style's canvas source reads. A canvas, not an
 * image URL, because hosts with a strict content security policy refuse MapLibre's fetch of one.
 */
async function rasterise(svg: string): Promise<string> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    document.getElementById(CANVAS_ID)?.remove()
    const canvas = document.createElement('canvas')
    canvas.id = CANVAS_ID
    canvas.hidden = true
    canvas.width = W * K
    canvas.height = H * K
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('The browser gave no 2D canvas context')
    ctx.drawImage(img, 0, 0)
    document.body.appendChild(canvas)
    return CANVAS_ID
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** The whole sheet as a MapLibre style, for MapView's `basemap`. */
export async function plotStyle(style: SymbolOptions): Promise<StyleSpecification> {
  const canvas = await rasterise(overlaySvg(style, SHEET))
  const overlay: CanvasSourceSpecification = { type: 'canvas', canvas, animate: false, coordinates: [lonLat(0, 0), lonLat(W, 0), lonLat(W, H), lonLat(0, H)] }
  return {
    version: 8,
    // The style spec's own types leave out canvas sources, which MapLibre adds.
    sources: { overlay: overlay as unknown as StyleSpecification['sources'][string] },
    layers: [
      { id: 'paper', type: 'background', paint: { 'background-color': SHEET.paper } },
      { id: 'overlay', type: 'raster', source: 'overlay', paint: { 'raster-fade-duration': 0, 'raster-resampling': 'linear' } },
    ],
  }
}
