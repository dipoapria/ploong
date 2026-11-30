import { Cici } from '../cici/Cici'
import { ITEMS } from '../cici/items'

/** Halaman pemeriksaan (hanya mode dev, buka #galeri): semua aksesoris dipakai Cici. */
export function Gallery() {
  return (
    <div style={{ height: '100%', overflow: 'auto', background: 'var(--bg)', padding: 12, width: '100%' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 8 }}>
        {ITEMS.map(it => (
          <div key={it.id} style={{ background: 'var(--surface)', borderRadius: 12, padding: 4, textAlign: 'center', fontSize: 11, fontWeight: 800 }}>
            <Cici still outfit={{ color: 'pink', [it.slot]: it.id }} mood="happy" />
            {it.name}
          </div>
        ))}
      </div>
    </div>
  )
}
