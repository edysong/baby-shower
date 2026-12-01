import { EVENT } from '../../config/event'
import triCameraSrc from '../../assets/img/personajes/tri-camera.webp'

interface GiftIntroProps {
  show: boolean
  onView: () => void
  onClose: () => void
}

const diaperStage = new URLSearchParams(window.location.search).get('p')
const diaperText = diaperStage === '2' ? 'pañales etapa 2'
                 : diaperStage === '3' ? 'pañales etapa 3'
                 : 'pañales etapa 3 o 4'

export function GiftIntro({ show, onView, onClose }: GiftIntroProps) {
  return (
    <div
      aria-modal="true"
      role="dialog"
      aria-label="Lista de regalos de Emmanuel"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 25,
        background: 'var(--paper)',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        transform: show ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform .45s cubic-bezier(.2,1,.4,1)',
        pointerEvents: show ? 'auto' : 'none',
      }}
    >
      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar"
        style={{
          position: 'absolute',
          top: 14,
          right: 14,
          minHeight: 40,
          minWidth: 40,
          border: 'none',
          background: 'none',
          font: '700 20px Nunito',
          color: 'var(--muted)',
          cursor: 'pointer',
        }}
      >
        ✕
      </button>

      {/* Content */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '52px 32px 36px',
        maxWidth: 380,
        width: '100%',
      }}>

        {/* Title: BABY / List */}
        <h1 style={{
          margin: '0 0 2px',
          font: "800 40px/1 'Baloo 2', sans-serif",
          color: 'var(--jungle)',
          letterSpacing: '2px',
        }}>
          BABY
        </h1>
        <div style={{
          font: '500 36px/1 Caveat, cursive',
          color: 'var(--sage)',
          fontStyle: 'italic',
          marginBottom: 24,
        }}>
          List
        </div>

        {/* Divider dots */}
        <div style={{ display: 'flex', gap: 5, marginBottom: 20 }}>
          {[0,1,2].map(i => (
            <div key={i} style={{
              width: 5, height: 5, borderRadius: '50%',
              background: 'var(--sage)', opacity: 0.5,
            }} />
          ))}
        </div>

        {/* Message 1 — mentions diapers stage 3 & 4 */}
        <p style={{
          margin: '0 0 22px',
          font: '400 15px/1.7 Nunito, sans-serif',
          color: 'var(--ink)',
        }}>
          Si deseas acompañar este hermoso momento con un presente, nos encantaría recibir{' '}
          <strong>{diaperText}</strong>{' '}
          y un lindo detalle que puedes elegir de nuestra lista, o sorprendernos con el obsequio que prefieras.
        </p>

        {/* CTA */}
        <button
          type="button"
          onClick={onView}
          style={{
            marginBottom: 22,
            padding: '9px 32px',
            border: '1.5px solid var(--jungle)',
            borderRadius: 4,
            background: 'transparent',
            color: 'var(--jungle)',
            font: "700 14px 'Baloo 2', sans-serif",
            cursor: 'pointer',
            letterSpacing: '0.12em',
          }}
          onPointerDown={e => {
            const el = e.currentTarget as HTMLElement
            el.style.background = 'var(--jungle)'
            el.style.color = '#fff'
          }}
          onPointerUp={e => {
            const el = e.currentTarget as HTMLElement
            el.style.background = 'transparent'
            el.style.color = 'var(--jungle)'
          }}
        >
          VER LISTA
        </button>

        {/* Message 2 */}
        <p style={{
          margin: '0 0 28px',
          font: '400 14px/1.65 Nunito, sans-serif',
          color: 'var(--ink)',
        }}>
          Te agradecemos marcar el regalo como{' '}
          <strong>reservado</strong>{' '}
          para evitar duplicados. Los regalos de la lista son una referencia visual, puedes elegir la marca o presentación que prefieras.
        </p>

        {/* Bottom — dino + date */}
        <div style={{
          marginTop: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          paddingTop: 16,
        }}>
          <img src={triCameraSrc} alt="" decoding="async" width={681} height={1259}
            style={{ width: 64, height: 'auto' }} />
          <div style={{
            font: '500 26px/1.1 Caveat, cursive',
            color: 'var(--jungle)',
            fontStyle: 'italic',
            marginTop: 6,
          }}>
            Te Esperamos
          </div>
          <div style={{
            font: '600 11px/1.5 Nunito, sans-serif',
            color: 'var(--muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
            marginTop: 2,
          }}>
            Guarda la fecha
          </div>
          <div style={{
            font: "800 18px/1 'Baloo 2', sans-serif",
            color: 'var(--orange)',
            marginTop: 2,
          }}>
            {EVENT.dateLabel}
          </div>
        </div>
      </div>
    </div>
  )
}
