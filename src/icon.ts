/**
 * The rus-symbol icon: a tank battalion on the march with a star in its hull. `ICON_SVG` is the
 * full-colour app icon; `ICON_MONO_SVG` is a single-colour 24 px icon on the same grid and stroke
 * as Tabler icons, for buttons and menus. `assets/icon/` holds the same SVGs and PNG renders
 * (`npm run icons` regenerates them).
 */

/* eslint-disable no-restricted-syntax -- the icon is artwork with fixed colours */
const OLIVE_TOP = '#4B5A32'
const OLIVE = '#2B361D'
const PAPER = '#F3F0DF'
const RED = '#E0262E'
/* eslint-enable no-restricted-syntax */

/** Five-pointed star centred at (cx, cy). */
const star = (cx: number, cy: number, r: number): string => Array.from({ length: 10 }, (_, i) => {
  const a = ((i * 36 - 90) * Math.PI) / 180
  const q = i % 2 === 0 ? r : r * 0.4
  return `${(cx + q * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}`
}).join(' L')

/** Full-colour app icon, 512 × 512. */
export const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">`
  + `<defs><linearGradient id="rus-symbol-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${OLIVE_TOP}"/><stop offset="1" stop-color="${OLIVE}"/></linearGradient></defs>`
  + `<rect x="16" y="16" width="480" height="480" rx="72" fill="url(#rus-symbol-bg)"/>`
  + `<g fill="none" stroke="${PAPER}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round">`
  + `<path d="M188 256 L320 152 L452 256 L320 360 Z"/><path d="M188 256 L58 256"/><path d="M78 204 L78 308"/><path d="M118 204 L118 308"/><path d="M158 204 L158 308"/>`
  + `</g><path d="M${star(320, 260, 62)} Z" fill="${RED}"/></svg>\n`

/** Single-colour icon, 24 × 24, stroked in `currentColor`. */
export const ICON_MONO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">`
  + `<path d="M10 12l6 -5l6 5l-6 5z"/><path d="M10 12h-8"/><path d="M3 9v6"/><path d="M7 9v6"/></svg>\n`

/** Pixel sizes of the PNG renders in `assets/icon/`. */
export const ICON_PNG_SIZES = [16, 32, 48, 64, 128, 180, 192, 256, 512] as const
