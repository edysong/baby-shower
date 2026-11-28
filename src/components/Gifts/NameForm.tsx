import { useState } from 'react'
import { getGuestName, setGuestName } from '../../lib/guest'

interface NameFormProps {
  onSubmit: (name: string) => void
  onCancel: () => void
  loading?: boolean
}

export function NameForm({ onSubmit, onCancel, loading }: NameFormProps) {
  const [name, setName] = useState(getGuestName())
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (trimmed.length < 2) { setError('Escribe al menos 2 caracteres'); return }
    if (trimmed.length > 40) { setError('Máximo 40 caracteres'); return }
    setGuestName(trimmed)
    onSubmit(trimmed)
  }

  return (
    <form onSubmit={handleSubmit} style={{ padding: '12px 0 4px', display: 'grid', gap: 8 }}>
      <label style={{ font: '800 13px Nunito, sans-serif', color: 'var(--muted)' }}>
        Tu nombre
        <input
          type="text"
          value={name}
          onChange={e => { setName(e.target.value); setError('') }}
          maxLength={40}
          autoFocus
          aria-describedby={error ? 'name-error' : undefined}
          style={{
            display: 'block',
            width: '100%',
            marginTop: 4,
            padding: '10px 12px',
            font: '600 16px Nunito, sans-serif',
            border: `2px solid ${error ? 'var(--terra)' : '#34465e33'}`,
            borderRadius: 8,
            background: 'var(--paper)',
            color: 'var(--ink)',
            outline: 'none',
          }}
        />
      </label>
      {error && (
        <span id="name-error" role="alert" style={{ font: '600 12px Nunito', color: 'var(--terra)' }}>
          {error}
        </span>
      )}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="submit"
          disabled={loading}
          style={{
            flex: 1, minHeight: 44, borderRadius: 10, border: 0,
            background: 'var(--navy)', color: '#fff',
            font: "800 16px 'Baloo 2', sans-serif",
            cursor: 'pointer',
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? 'Un momento…' : 'Yo lo llevo'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          style={{
            minHeight: 44, padding: '0 16px', borderRadius: 10,
            border: '2px solid #34465e33', background: 'none',
            font: '600 15px Nunito, sans-serif', color: 'var(--muted)',
            cursor: 'pointer',
          }}
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}
