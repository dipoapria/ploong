export interface Palette {
  id: string
  name: string
  worm: string
  wormD: string
  belly: string
}

export const PALETTES: Palette[] = [
  { id: 'pink', name: 'Pink Permen', worm: '#FFB6CD', wormD: '#E27BA0', belly: '#FFE3EC' },
  { id: 'persik', name: 'Persik', worm: '#FFC8A8', wormD: '#E8916A', belly: '#FFE6D6' },
  { id: 'lavender', name: 'Lavender', worm: '#D6C2F7', wormD: '#9C7FD6', belly: '#EFE6FF' },
  { id: 'mint', name: 'Mint', worm: '#B5EBD6', wormD: '#5DB592', belly: '#E3F8EF' },
  { id: 'mentega', name: 'Mentega', worm: '#FFE49A', wormD: '#D9AE3E', belly: '#FFF4CF' },
  { id: 'langit', name: 'Biru Langit', worm: '#B8DDF8', wormD: '#6AA8D8', belly: '#E4F2FD' },
  { id: 'cokelat', name: 'Cokelat Setoran', worm: '#D9A47F', wormD: '#A86F4C', belly: '#F0D2BC' },
]

export const paletteOf = (id?: string) => PALETTES.find(p => p.id === id) ?? PALETTES[0]
