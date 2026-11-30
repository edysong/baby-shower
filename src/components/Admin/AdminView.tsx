import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

interface RSVPRow { name: string; companions: string | null; confirmed_at: string }
interface GiftRow  { name: string; category: string; claimed_by_name: string | null; claimed_at: string | null }

export function AdminView() {
  const [rsvps, setRsvps]   = useState<RSVPRow[]>([])
  const [gifts, setGifts]   = useState<GiftRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      supabase.rpc('get_rsvp_list'),
      supabase.from('gifts_public').select('name,category,claimed_by_name,claimed_at').order('sort'),
    ]).then(([rsvpRes, giftRes]) => {
      setRsvps((rsvpRes.data ?? []) as RSVPRow[])
      setGifts((giftRes.data ?? []) as GiftRow[])
      setLoading(false)
    })
  }, [])

  const claimed = gifts.filter(g => g.claimed_by_name)
  const free    = gifts.filter(g => !g.claimed_by_name && g.category !== 'Pañales')

  const fmt = (iso: string) =>
    new Date(iso).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' })

  const section = (title: string, count: number, color: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '28px 0 10px' }}>
      <span style={{ font: "800 17px 'Baloo 2'", color }}>{title}</span>
      <span style={{
        background: color, color: '#fff', borderRadius: 999,
        font: '700 12px Nunito', padding: '1px 9px',
      }}>{count}</span>
    </div>
  )

  if (loading) return (
    <div style={{ padding: 32, textAlign: 'center', font: '600 15px Nunito', color: 'var(--muted)' }}>
      Cargando…
    </div>
  )

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 50,
      background: 'var(--paper)', overflowY: 'auto',
      padding: '20px 20px 40px',
      font: '14px Nunito, sans-serif',
    }}>
      <h1 style={{ font: "800 22px 'Baloo 2'", color: 'var(--jungle)', margin: '0 0 4px' }}>
        Panel Baby Shower Emmanuel
      </h1>
      <p style={{ color: 'var(--muted)', margin: '0 0 4px', font: '600 13px Nunito' }}>
        Solo visible con el link secreto
      </p>

      {/* Stats */}
      <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
        {[
          { label: 'Confirmaron', val: rsvps.length, color: 'var(--jungle)' },
          { label: 'Regalos elegidos', val: claimed.length, color: 'var(--orange)' },
          { label: 'Regalos libres', val: free.length, color: 'var(--muted)' },
        ].map(s => (
          <div key={s.label} style={{
            flex: 1, minWidth: 90, padding: '12px 14px', borderRadius: 12,
            background: '#fff', boxShadow: '0 2px 8px #3f6b4a18', textAlign: 'center',
          }}>
            <div style={{ font: "800 28px/1 'Baloo 2'", color: s.color }}>{s.val}</div>
            <div style={{ font: '600 11px Nunito', color: 'var(--muted)', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* RSVPs */}
      {section('Confirmaciones de asistencia', rsvps.length, 'var(--jungle)')}
      {rsvps.length === 0 ? (
        <p style={{ color: 'var(--muted)', font: '600 13px Nunito' }}>Aún no hay confirmaciones.</p>
      ) : (
        <div style={{ display: 'grid', gap: 8 }}>
          {rsvps.map((r, i) => (
            <div key={i} style={{
              background: '#fff', borderRadius: 10, padding: '10px 14px',
              boxShadow: '0 1px 6px #3f6b4a12',
            }}>
              <div style={{ font: "700 15px 'Baloo 2'", color: 'var(--ink)' }}>{r.name}</div>
              {r.companions && (
                <div style={{ font: '600 13px Nunito', color: 'var(--muted)', marginTop: 1 }}>
                  Con: {r.companions}
                </div>
              )}
              <div style={{ font: '600 11px Nunito', color: '#bbb', marginTop: 3 }}>
                {fmt(r.confirmed_at)}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Claimed gifts */}
      {section('Regalos elegidos', claimed.length, 'var(--orange)')}
      {claimed.length === 0 ? (
        <p style={{ color: 'var(--muted)', font: '600 13px Nunito' }}>Nadie ha elegido regalos aún.</p>
      ) : (
        <div style={{ display: 'grid', gap: 6 }}>
          {claimed.map((g, i) => (
            <div key={i} style={{
              background: '#fff', borderRadius: 10, padding: '10px 14px',
              boxShadow: '0 1px 6px #3f6b4a12',
              display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', gap: 8,
            }}>
              <div>
                <div style={{ font: '600 14px Nunito', color: 'var(--ink)' }}>{g.name}</div>
                <div style={{ font: '600 11px Nunito', color: 'var(--muted)', marginTop: 1 }}>
                  {g.category}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ font: "700 13px 'Baloo 2'", color: 'var(--jungle)' }}>
                  {g.claimed_by_name}
                </div>
                {g.claimed_at && (
                  <div style={{ font: '600 10px Nunito', color: '#bbb' }}>{fmt(g.claimed_at)}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Free gifts */}
      {section('Regalos disponibles', free.length, 'var(--muted)')}
      {free.length === 0 ? (
        <p style={{ color: 'var(--jungle)', font: '700 13px Nunito' }}>¡Todos los regalos fueron elegidos! 🎉</p>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {free.map((g, i) => (
            <span key={i} style={{
              background: '#f0ebe0', borderRadius: 8, padding: '5px 10px',
              font: '600 12px Nunito', color: 'var(--muted)',
            }}>
              {g.name}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
