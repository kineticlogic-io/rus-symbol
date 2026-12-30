/**
 * The published documents this library draws from. Every catalog entry cites a page, or states the
 * library convention it follows where the source is silent.
 */

export const SOURCES = {
  'russian-way-of-war': {
    short: 'The Russian Way of War',
    title: 'The Russian Way of War: Force Structure, Tactics, and Modernization of the Russian Ground Forces',
    authors: 'Lester W. Grau and Charles K. Bartles',
    publisher: 'Foreign Military Studies Office, U.S. Army, Fort Leavenworth',
    date: '2016 (v1.2, 22 August 2017)',
    note: 'Appendix, Russian Military Symbology, pp. 390-401. The book states that graphics without an attribution are the creations or translations of the authors.',
  },
  'mil-std-2525d': {
    short: 'MIL-STD-2525D',
    title: 'Joint Military Symbology (MIL-STD-2525D)',
    authors: 'U.S. Department of Defense',
    publisher: 'U.S. Department of Defense',
    date: '10 June 2014',
    note: 'The numeric symbol identification code read by `from2525`. https://www.jcs.mil/Portals/36/Documents/Doctrine/Other_Pubs/ms_2525d.pdf',
  },
  'mil-std-2525c': {
    short: 'MIL-STD-2525C',
    title: 'Common Warfighting Symbology (MIL-STD-2525C)',
    authors: 'U.S. Department of Defense',
    publisher: 'U.S. Department of Defense',
    date: '17 November 2008',
    note: 'The letter symbol identification code read by `from2525`. https://www.jcs.mil/Portals/36/Documents/Doctrine/Other_Pubs/ms_2525c.pdf',
  },
} as const

export type SourceId = keyof typeof SOURCES

export interface Citation {
  readonly source: SourceId
  readonly page: number
}

/** A page of the symbology appendix in The Russian Way of War. */
export const page = (n: number): Citation => ({ source: 'russian-way-of-war', page: n })
