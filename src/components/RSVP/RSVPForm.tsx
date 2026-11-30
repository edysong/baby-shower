import { useState } from 'react'
import { useRSVP } from '../../hooks/useRSVP'
import triCameraSrc from '../../assets/img/personajes/tri-camera.webp'

interface RSVPFormProps {
  show: boolean
  onClose: () => void
}

export function RSVPForm({ show, onClose }: RSVPFormProps) {
  const { status, submit } = useRSVP()
  const [name, setName] = useState('')
  const [companions, setCompanions] = useState('')
  const [nameError, setNameError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 2) {
      setNameError('Escribe tu nombre completo')
      return
    }
    setNameError('')
    await submit(name, companions)
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    minHeight: 48,
    padding: '0 14px',
    borderRadius: 10,
    border: '1.5px solid #d4c9b0',
    background: '#fffdf9',
    font: '600 15px Nunito, sans-serif',
    color: 'var(--ink)',
    boxSizing: 'border-box',
    outline: 'none',
  }

  return (
    <div
      aria-modal="true"
      role="dialog"
      aria-label="Confirmar asistencia"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 26,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        transform: show ? 'translateY(0)' : 'translateY(100%)',
        transition: 'transform .4s cubic-bezier(.2,1,.4,1)',
        pointerEvents: show ? 'auto' : 'none',
      }}
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        style={{ flex: 1, background: 'rgba(43,59,36,0.4)', border: 'none', cursor: 'pointer' }}
      />

      {/* Sheet */}
      <div style={{
        background: 'var(--paper)',
        borderRadius: '20px 20px 0 0',
        padding: '20px 24px calc(32px + env(safe-area-inset-bottom))',
        boxShadow: '0 -8px 40px #3f6b4a22',
      }}>
        {/* Handle */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18 }}>
          <div style={{ width: 40, height: 4, borderRadius: 2, background: '#3f6b4a33' }} />
        </div>

        {status === 'done' ? (
          /* Success state */
          <div style={{ textAlign: 'center', padding: '8px 0 4px' }}>
            <img src={triCameraSrc} alt="" style={{ width: 64, height: 'auto' }} />
            <div style={{ font: "800 20px/1.2 'Baloo 2', sans-serif", color: 'var(--jungle)', marginTop: 10 }}>
              ¡Confirmado!
            </div>
            <p style={{ font: '600 14px/1.5 Nunito', color: 'var(--muted)', margin: '6px 0 18px' }}>
              Ya quedaste en la lista. Nico y Juli te esperan.
            </p>
            <button
              type="button"
              onClick={onClose}
              style={{
                width: '100%', minHeight: 48, borderRadius: 12, border: 0,
                background: 'var(--jungle)', color: '#fff',
                font: "800 16px 'Baloo 2'", cursor: 'pointer',
              }}
            >
              Listo
            </button>
          </div>
        ) : (
          /* Form */
          <form onSubmit={handleSubmit} noValidate>
            <h2 style={{ margin: '0 0 4px', font: "800 20px/1.2 'Baloo 2', sans-serif", color: 'var(--jungle)' }}>
              Confirmar asistencia
            </h2>
            <p style={{ margin: '0 0 18px', font: '600 13px Nunito', color: 'var(--muted)' }}>
              Cuéntanos quién va a venir
            </p>

            <div style={{ display: 'grid', gap: 12 }}>
              {/* Name */}
              <div>
                <label style={{ display: 'block', font: '700 12px Nunito', color: 'var(--muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Tu nombre *
                </label>
                <input
                  type="text"
                  placeholder="Nombre completo"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  style={{ ...inputStyle, borderColor: nameError ? '#e05a2b' : '#d4c9b0' }}
                  maxLength={60}
                  autoComplete="name"
                />
                {nameError && (
                  <span style={{ font: '600 12px Nunito', color: '#e05a2b', marginTop: 3, display: 'block' }}>
                    {nameError}
                  </span>
                )}
              </div>

              {/* Companions */}
              <div>
                <label style={{ display: 'block', font: '700 12px Nunito', color: 'var(--muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  ¿Con quién vas? <span style={{ fontWeight: 400 }}>(opcional)</span>
                </label>
                <textarea
                  placeholder="Ej: mi esposo y mi hijo Juan"
                  value={companions}
                  onChange={e => setCompanions(e.target.value)}
                  rows={2}
                  style={{
                    ...inputStyle,
                    minHeight: 'unset',
                    padding: '12px 14px',
                    resize: 'none',
                    lineHeight: '1.5',
                  }}
                  maxLength={120}
                />
              </div>

              {status === 'error' && (
                <p style={{ font: '600 13px Nunito', color: '#e05a2b', margin: 0, textAlign: 'center' }}>
                  Algo falló. Intenta de nuevo.
                </p>
              )}

              <button
                type="submit"
                disabled={status === 'loading'}
                style={{
                  minHeight: 52, borderRadius: 12, border: 0,
                  background: status === 'loading' ? '#7a9e7e' : 'var(--jungle)',
                  color: '#fff',
                  font: "800 18px 'Baloo 2'", cursor: status === 'loading' ? 'default' : 'pointer',
                  transition: 'background .2s',
                }}
              >
                {status === 'loading' ? 'Guardando…' : '¡Confirmo que voy! 🦕'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
