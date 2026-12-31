/**
 * A MIL-STD-2525 symbol drawn by milsymbol, beside its Russian counterpart on the converter page.
 * milsymbol loads with the first one, so the other pages never fetch it.
 */

import { useEffect, useState } from 'react'
import { PALETTES } from '../../src/index'
import { log } from './lib/log'
import { useSymbolStyle } from './symbolStyle'

type Milsymbol = typeof import('milsymbol')['default']

let library: Promise<Milsymbol> | undefined
const loadMilsymbol = () => (library ??= import('milsymbol').then(m => m.default))

export function Sym2525({ sidc }: { sidc: string }) {
  const mono = useSymbolStyle().colorMode === 'mono'
  const [ms, setMs] = useState<{ lib: Milsymbol } | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let live = true
    loadMilsymbol().then(
      (lib) => { if (live) setMs({ lib }) },
      (err: unknown) => {
        log.error('Could not load milsymbol', err)
        if (live) setFailed(true)
      },
    )
    return () => { live = false }
  }, [])
  if (failed) return <span className="muted">The 2525 symbol could not be loaded. Reload the page to try again.</span>
  if (!ms) return null
  const symbol = new ms.lib.Symbol(sidc, { size: 36, standard: '2525', ...(mono ? { monoColor: PALETTES.mono.black, fill: false } : {}) })
  if (!symbol.isValid()) return <span className="muted">Not a 2525 symbol</span>
  const { width, height } = symbol.getSize()
  return <span className="sym"><img src={symbol.toDataURL()} width={width} height={height} alt={`MIL-STD-2525 symbol ${sidc}`} /></span>
}
