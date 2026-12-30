/** A symbol drawn inline by the library, in the page's current symbol style. */

import { useMemo } from 'react'
import { Symbol, type SymbolOptions } from '../../src/index'
import { useSymbolStyle } from './symbolStyle'

interface SymProps {
  code: string
  size?: number
  options?: SymbolOptions | undefined
  label?: string | undefined
}

export function Sym({ code, size = 28, options, label }: SymProps) {
  const style = useSymbolStyle()
  const svg = useMemo(() => new Symbol(code, { size, ...options, ...style }).asSVG(), [code, size, options, style])
  return <span className="sym" role="img" aria-label={label ?? code} dangerouslySetInnerHTML={{ __html: svg }} />
}
