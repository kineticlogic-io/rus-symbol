/** How the guide draws symbols: in the colours staff maps print, or in one. The same in both themes. */

import { createContext, useContext } from 'react'
import type { SymbolOptions } from '../../src/index'

/** Red, black and blue as printed, or black alone. */
export type SymbolView = 'colour' | 'mono'

export const SYMBOL_STYLES: Readonly<Record<SymbolView, SymbolOptions>> = {
  colour: { colorMode: 'dark' },
  mono: { colorMode: 'mono' },
}

export const SymbolStyleContext = createContext<SymbolOptions>(SYMBOL_STYLES.colour)

export const useSymbolStyle = (): SymbolOptions => useContext(SymbolStyleContext)
