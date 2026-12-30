/**
 * The guide's army palette, written as stareSDK token values so every stareSDK component picks it
 * up, the same way ntds-symbol's Navy palette does. Dark is field green with a signal red accent;
 * light is map paper with the red a staff officer marks his own troops in. The type is ParaType's
 * PT family, drawn for Russian, with Russo One for headings. Applied to `<html>` whenever the theme
 * changes.
 */

import { createContext, useContext } from 'react'
import type { ThemeName } from '@kineticlogic/staresdk'
import type { SymbolOptions } from '../../src/index'

const SHARED = {
  '--font-sans': "'PT Sans', 'Segoe UI', system-ui, sans-serif",
  '--font-header': "'Russo One', 'PT Sans', sans-serif",
  '--font-mono': "'PT Mono', ui-monospace, Consolas, monospace",
  '--radius-sm': '1px',
  '--radius-md': '2px',
  '--radius-lg': '3px',
}

export const ARMY: Readonly<Record<ThemeName, Readonly<Record<string, string>>>> = {
  dark: {
    ...SHARED,
    '--color-bg-primary': '#151A10',
    '--color-bg-secondary': '#1C2316',
    '--color-glass-bg': '#232B1B',
    '--color-glass-border': '#3E4A30',
    '--surface-layer-2': '#2B3521',
    '--border-strong': '#5D6C48',
    '--color-accent': '#FF6A5E',
    '--brand-primary-hover': '#FF8B81',
    '--brand-primary-active': '#D9483D',
    '--highlight-bg': '#2B3521',
    '--highlight-bg-strong': '#3E4A30',
    '--highlight-fg': '#FF8B81',
    '--brand-subtle': 'rgba(255, 106, 94, 0.13)',
    '--wiki-code-border': 'rgba(255, 106, 94, 0.28)',
    '--color-text-primary': '#EFEDDD',
    '--color-text-secondary': '#B9BEA3',
    '--text-muted': '#979E82',
    '--text-inverse': '#151A10',
    '--color-link': '#D8C98A',
    '--color-link-hover': '#EFE2AC',
  },
  light: {
    ...SHARED,
    '--color-bg-primary': '#F5F2E4',
    '--color-bg-secondary': '#ECE8D5',
    '--color-glass-bg': '#E7E3CE',
    '--color-glass-border': '#C6C3A6',
    '--surface-layer-2': '#DDD9C0',
    '--border-strong': '#848566',
    '--color-accent': '#B3121D',
    '--brand-primary-hover': '#C92631',
    '--brand-primary-active': '#8B0C15',
    '--highlight-bg': '#DDD9C0',
    '--highlight-bg-strong': '#CFCBAE',
    '--highlight-fg': '#8B0C15',
    '--brand-subtle': 'rgba(179, 18, 29, 0.09)',
    '--wiki-code-border': 'rgba(179, 18, 29, 0.25)',
    '--color-text-primary': '#1E2415',
    '--color-text-secondary': '#4C543A',
    '--text-muted': '#5A6146',
    '--text-inverse': '#FFFFFF',
    '--color-link': '#3F5A1E',
    '--color-link-hover': '#2B4012',
  },
}

export function applyArmy(theme: ThemeName): void {
  const style = document.documentElement.style
  for (const [token, value] of Object.entries(ARMY[theme])) style.setProperty(token, value)
}

/** How symbols are coloured: red, black and blue as staff maps print them, or in one colour. */
export type SymbolView = 'colour' | 'mono'

/** Symbol options for a view and theme: light ink on the dark theme, dark ink on the light one. */
export function symbolStyle(view: SymbolView, theme: ThemeName): SymbolOptions {
  if (view === 'mono') return { color: ARMY[theme]['--color-text-primary'] ?? '#000000' }
  return { colorMode: theme === 'dark' ? 'light' : 'dark' }
}

export const SymbolStyleContext = createContext<SymbolOptions>({ colorMode: 'light' })

export const useSymbolStyle = (): SymbolOptions => useContext(SymbolStyleContext)
