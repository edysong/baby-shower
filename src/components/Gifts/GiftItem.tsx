import { useState } from 'react'
import { NameForm } from './NameForm'
import type { Gift } from '../../hooks/useGifts'
import fp1 from '../../assets/img/decor/footprint-1.webp'
import fp2 from '../../assets/img/decor/footprint-2.webp'

interface GiftItemProps {
  gift: Gift
  onClaim: (id: string, name: string) => Promise<boolean>
  onRelease: (id: string) => void
}

export function GiftItem({ gift, onClaim, onRelease }: GiftItemProps) {
  const [expanded, setExpanded] = useState(false)
  const [loading, setLoading] = useState(false)

  const isTaken = !!gift.claimed_by_name
  const isMine = gift.mine

  const handleClaim = async (name: string) => {
    setLoading(true)
    await onClaim(gift.id, name)
    setLoading(false)
    setExpanded(false)
  }

  if (isTaken && !isMine) {
    return (
      <div style={{ padding: '12px 0', borderBottom: '1px dotted #3f6b4a22', opacity: 0.6, display: 'flex', alignItems: 'flex-start', gap: 6 }}>
        <img src={fp2} alt="" decoding="async" width={90} height={100} style={{ width: 14, marginTop: 3, opacity: 0.5, flexShrink: 0 }} />
        <div>
          <span style={{
            font: '600 15px Nunito, sans-serif',
            color: 'var(--ink)',
            textDecoration: 'line-through',
            textDecorationColor: 'var(--orange)',
            textDecorationThickness: 2,
          }}>
            {gift.name}
          </span>
          {gift.note && (
            <span style={{ font: '600 12px Nunito', color: 'var(--muted)', marginLeft: 6 }}>{gift.note}</span>
          )}
          <div style={{ font: '600 12px Nunito, sans-serif', color: 'var(--orange)', marginTop: 2 }}>
            Lo lleva <em>{gift.claimed_by_name}</em>
          </div>
        </div>
      </div>
    )
  }

  if (isMine) {
    return (
      <div style={{ padding: '12px 0', borderBottom: '1px dotted #3f6b4a22', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
        <img src={fp1} alt="" decoding="async" width={90} height={100} style={{ width: 14, marginTop: 3, flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
            <div>
              <span style={{
                font: '600 15px Nunito, sans-serif',
                color: 'var(--ink)',
                textDecoration: 'line-through',
                textDecorationColor: 'var(--orange)',
                textDecorationThickness: 2,
              }}>
                {gift.name}
              </span>
              {gift.note && (
                <span style={{ font: '600 12px Nunito', color: 'var(--muted)', marginLeft: 6 }}>{gift.note}</span>
              )}
              <div style={{ font: '600 12px Nunito, sans-serif', color: 'var(--jungle)', marginTop: 2 }}>
                Lo llevas tú ♡
              </div>
            </div>
            <button
              type="button"
              onClick={() => onRelease(gift.id)}
              style={{
                minHeight: 36, padding: '0 12px', borderRadius: 8,
                border: '1.5px solid #3f6b4a44', background: 'none',
                font: '600 13px Nunito', color: 'var(--muted)',
                cursor: 'pointer', flexShrink: 0,
              }}
            >
              Ya no lo llevo
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ borderBottom: '1px dotted #3f6b4a22' }}>
      <button
        type="button"
        onClick={() => setExpanded(e => !e)}
        style={{
          width: '100%', minHeight: 52, padding: '12px 0',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          background: 'none', border: 'none', cursor: 'pointer',
          textAlign: 'left',
          gap: 6,
        }}
        aria-expanded={expanded}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <img src={fp1} alt="" decoding="async" width={90} height={100}
            style={{ width: 14, opacity: 0.3, flexShrink: 0 }} />
          <div>
            <span style={{ font: '600 15px Nunito, sans-serif', color: 'var(--ink)' }}>
              {gift.name}
            </span>
            {gift.note && (
              <span style={{ font: '600 12px Nunito', color: 'var(--muted)', marginLeft: 6 }}>{gift.note}</span>
            )}
          </div>
        </div>
        <span style={{ font: '600 20px Nunito', color: 'var(--jungle)', marginLeft: 8 }} aria-hidden="true">
          {expanded ? '−' : '+'}
        </span>
      </button>
      {expanded && (
        <NameForm
          onSubmit={handleClaim}
          onCancel={() => setExpanded(false)}
          loading={loading}
        />
      )}
    </div>
  )
}
