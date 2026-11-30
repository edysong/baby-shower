import { useGifts } from '../../hooks/useGifts'
import { GiftItem } from './GiftItem'
import { Toast } from '../ui/Toast'
import type { Gift } from '../../hooks/useGifts'
import triCameraSrc from '../../assets/img/personajes/tri-camera.webp'
import leafMintSrc  from '../../assets/img/decor/leaf-mint.webp'

const BASE_CATEGORIES = ['Aseo y cuidado', 'Ropa', 'Alimentación', 'Paseo', 'Juguetes', 'Regalos grandes']

// Read ?p=2 or ?p=3 from URL once
const diaperStage = new URLSearchParams(window.location.search).get('p') ?? undefined

interface GiftListProps {
  show: boolean
  onBack: () => void
}

export function GiftList({ show, onBack }: GiftListProps) {
  const { status, gifts: allGifts, toast, clearToast, claim, release, retry } = useGifts()

  // Filter pañales based on URL param
  const gifts = allGifts.filter(g => {
    if (g.category !== 'Pañales') return true
    if (!diaperStage) return false
    return g.name.includes(`etapa ${diaperStage}`)
  })

  const CATEGORIES = diaperStage
    ? ['Pañales', ...BASE_CATEGORIES]
    : BASE_CATEGORIES

  const claimed = gifts.filter(g => g.claimed_by_name).length
  const total = gifts.length
  const pct = total > 0 ? Math.round((claimed / total) * 100) : 0

  const grouped = CATEGORIES.reduce<Record<string, Gift[]>>((acc, cat) => {
    const items = gifts.filter(g => g.category === cat)
    if (items.length) acc[cat] = items
    return acc
  }, {})

  return (
    <>
      <div
        role="region"
        aria-label="Lista de regalos"
        aria-live="polite"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 22,
          display: 'flex',
          flexDirection: 'column',
          transform: show ? 'translateY(0)' : 'translateY(100%)',
          transition: 'transform .4s cubic-bezier(.2,1,.4,1)',
          pointerEvents: show ? 'auto' : 'none',
        }}
      >
        {/* Backdrop */}
        <button
          type="button"
          aria-label="Cerrar lista de regalos"
          onClick={onBack}
          style={{
            flex: 1, background: 'rgba(43,59,36,0.35)',
            border: 'none', cursor: 'pointer',
          }}
        />

        {/* Sheet */}
        <div style={{
          background: 'var(--paper)',
          borderRadius: '20px 20px 0 0',
          maxHeight: '82svh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 -8px 40px #3f6b4a22',
        }}>
          {/* Handle */}
          <div style={{ padding: '12px 0 0', display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: 40, height: 4, borderRadius: 2, background: '#3f6b4a33' }}/>
          </div>

          {/* Header */}
          <div style={{ padding: '12px 20px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <img src={triCameraSrc} alt="" decoding="async" width={681} height={1259}
                  style={{ width: 36, height: 'auto', flexShrink: 0 }} />
                <h2 style={{ margin: 0, font: "800 20px/1.1 'Baloo 2', sans-serif", color: 'var(--jungle)' }}>
                  ¿Qué le llevas a Emmanuel?
                </h2>
              </div>
              <button
                type="button"
                onClick={onBack}
                aria-label="Cerrar"
                style={{
                  minHeight: 44, minWidth: 44, border: 'none', background: 'none',
                  font: '600 20px Nunito', color: 'var(--muted)', cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            {status === 'ok' && total > 0 && (
              <div style={{ marginTop: 10 }}>
                <div style={{ font: '600 13px Nunito, sans-serif', color: 'var(--muted)', marginBottom: 6 }}>
                  {claimed} de {total} ya tienen quién los lleve
                </div>
                {/* Footprint progress bar */}
                <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                  {Array.from({ length: total }).map((_, i) => (
                    <div
                      key={i}
                      style={{
                        width: 12, height: 12,
                        borderRadius: '50%',
                        background: i < claimed ? 'var(--sage)' : '#3f6b4a22',
                        transition: 'background .3s',
                      }}
                    />
                  ))}
                </div>
                <div style={{ font: '600 11px Nunito', color: 'var(--muted)', marginTop: 3 }}>
                  {pct}% completado
                </div>
              </div>
            )}
          </div>

          {/* Scrollable content */}
          <div style={{ overflowY: 'auto', flex: 1, padding: '16px 20px 32px' }}>
            {status === 'loading' && (
              <p style={{ textAlign: 'center', color: 'var(--muted)', font: '600 15px Nunito' }}>
                Cargando lista…
              </p>
            )}
            {status === 'error' && (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <p style={{ color: 'var(--muted)', font: '600 15px Nunito', marginBottom: 4 }}>
                  No pudimos cargar la lista.
                </p>
                <p style={{ color: 'var(--muted)', font: '600 13px Nunito', marginBottom: 12 }}>
                  Revisa tu conexión o configura Supabase.
                </p>
                <button
                  type="button"
                  onClick={retry}
                  style={{
                    minHeight: 44, padding: '0 24px', borderRadius: 10,
                    border: 'none', background: 'var(--jungle)', color: '#fff',
                    font: "800 16px 'Baloo 2'", cursor: 'pointer',
                  }}
                >
                  Reintentar
                </button>
              </div>
            )}
            {status === 'ok' && Object.entries(grouped).map(([cat, items]) => (
              <div key={cat} style={{ marginBottom: 20 }}>
                <h3 style={{
                  margin: '0 0 4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  font: "800 14px/1 'Baloo 2', sans-serif",
                  color: 'var(--jungle)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                }}>
                  <img src={leafMintSrc} alt="" decoding="async"
                    style={{ width: 14, height: 'auto', opacity: 0.8 }} />
                  {cat}
                </h3>
                {items.map(g => (
                  <GiftItem
                    key={g.id}
                    gift={g}
                    onClaim={claim}
                    onRelease={release}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {toast && <Toast message={toast} onDone={clearToast} />}
    </>
  )
}
