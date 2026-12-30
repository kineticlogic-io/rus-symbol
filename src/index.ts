/**
 * rus-symbol: Russian military map symbols as SVG and Canvas, drawn from published sources (see
 * SOURCES.md).
 */

export { Symbol, PALETTES } from './symbol'
export type { SymbolOptions, SymbolMetadata, ColorMode, Side, Emplacement } from './symbol'
export { CATALOG, CATEGORIES, SETS, SUBUNITS, BRANCHES, parseCode, findEntry } from './catalog'
export type { CatalogEntry, Category, SymbolSet, Subunit, Branch, ParsedCode } from './catalog'
export { from2525 } from './convert'
export type { ConvertOptions, Converted } from './convert'
export { ICON_SVG, ICON_MONO_SVG } from './icon'
export { SOURCES } from './sources'
export type { Citation, SourceId } from './sources'

export { version } from '../package.json'
