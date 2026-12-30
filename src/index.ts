/**
 * rus-symbol: Russian military map symbols as SVG and Canvas, drawn from published sources (see
 * SOURCES.md).
 */

export { Symbol } from './symbol'
export type { SymbolOptions, SymbolMetadata, Emplacement } from './symbol'
export { PALETTES } from './render'
export type { ColorMode, DrawingOptions, Side } from './render'
export { CATALOG, CATEGORIES, SETS, SUBUNITS, BRANCHES, parseCode, findEntry } from './catalog'
export type { CatalogEntry, Category, SymbolSet, Subunit, Branch, ParsedCode } from './catalog'
export { from2525 } from './convert'
export type { ConvertOptions, Converted } from './convert'
export { ICON_SVG, ICON_MONO_SVG } from './icon'
export { SOURCES } from './sources'
export type { Citation, SourceId } from './sources'

export { version } from '../package.json'
export { Graphic } from './graphic'
export type { GraphicOptions } from './graphic'
export type { GraphicEntry } from './graphics'
export type { Point } from './geometry'
