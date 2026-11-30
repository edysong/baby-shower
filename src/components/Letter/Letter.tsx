import { Stamp } from './Stamp'
import { EVENT } from '../../config/event'
import { downloadIcs } from '../../lib/ics'
import fp1 from '../../assets/img/decor/footprint-1.webp'

interface LetterProps {
  show: boolean
  onGifts: () => void
  onRSVP: () => void
  rsvpDone: boolean
}

export function Letter({ show, onGifts, onRSVP, rsvpDone }: LetterProps) {
  const { postmark } = EVENT
  const footprint = (
    <img src={fp1} alt="" decoding="async" width={90} height={100}
      style={{ width: 14, height: 'auto', display: 'inline-block', verticalAlign: 'middle', marginRight: 6, opacity: 0.7 }}
    />
  )

  return (
    <article
      aria-live="polite"
      style={{
        position: 'absolute',
        left: '50%',
        top: '49%',
        width: 'calc(100% - 40px)',
        maxWidth: 390,
        maxHeight: 'calc(100svh - 210px)',
        overflowY: 'auto',
        zIndex: 20,
        padding: 9,
        borderRadius: 12,
        background: 'repeating-linear-gradient(-45deg, var(--jungle) 0 13px, var(--paper) 13px 20px, var(--orange) 20px 33px, var(--paper) 33px 40px)',
        boxShadow: '0 16px 40px #3f6b4a33',
        transform: show
          ? 'translate(-50%,-50%) rotate(-1.5deg)'
          : 'translate(-50%,-50%) scale(.92) rotate(3deg)',
        opacity: show ? 1 : 0,
        transition: show
          ? 'transform .9s cubic-bezier(.2,1.2,.4,1), opacity .5s'
          : 'none',
        pointerEvents: show ? 'auto' : 'none',
      }}
    >
      <div style={{
        position: 'relative',
        background: 'var(--paper)',
        borderRadius: 6,
        padding: '18px 18px 16px',
      }}>
        {/* Header row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ font: '800 12px/1.3 Nunito, sans-serif', color: 'var(--sage)' }}>
            Correo Jurásico
            <b style={{ display: 'block', font: "800 15px/1.2 'Baloo 2', sans-serif", color: 'var(--orange)' }}>
              Entrega especial
            </b>
          </div>
          <Stamp />
        </div>

        {/* Postmark */}
        <div style={{
          position: 'absolute',
          right: 58,
          top: 12,
          width: 58,
          height: 58,
          border: '2px solid var(--jungle)',
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          textAlign: 'center',
          font: '800 8.5px/1.25 Nunito, sans-serif',
          color: 'var(--jungle)',
          opacity: 0.55,
          transform: 'rotate(-14deg)',
          pointerEvents: 'none',
        }}>
          {postmark.city}<br/>{postmark.month}<br/>{postmark.year}
        </div>

        {/* Title */}
        <h1 style={{ margin: '12px 0 0', font: "800 19px/1.1 'Baloo 2', sans-serif", color: 'var(--muted)' }}>
          Baby shower de{' '}
          <span style={{
            display: 'block',
            font: "800 clamp(42px,12.5vw,54px)/.95 'Baloo 2', sans-serif",
            color: 'var(--jungle)',
            marginTop: 2,
          }}>
            {EVENT.babyName}
            {/* gold underline stroke */}
            <svg viewBox="0 0 200 12" aria-hidden="true" style={{ display: 'block', width: '100%', height: 10, marginTop: -2 }}>
              <path d="M4 7 C50 2, 100 10, 150 5 C170 3, 190 8, 196 7" stroke="var(--gold)" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
            </svg>
          </span>
        </h1>

        {/* Handwritten message */}
        <p style={{ font: '600 20px/1.2 Caveat, cursive', color: 'var(--orange)', margin: '4px 0 10px' }}>
          {EVENT.message}
        </p>

        {/* Event details */}
        <dl style={{ margin: 0, display: 'grid', gap: 8 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '56px 1fr', alignItems: 'end', borderBottom: '2px dotted #3f6b4a33', paddingBottom: 5 }}>
            <dt style={{ font: '800 12px Nunito, sans-serif', color: 'var(--muted)', display: 'flex', alignItems: 'center' }}>
              {footprint}Cuándo
            </dt>
            <dd style={{ margin: 0, font: '800 15px/1.3 Nunito, sans-serif', color: 'var(--ink)' }}>
              {EVENT.dateLabel} · <span style={{ whiteSpace: 'nowrap' }}>{EVENT.timeLabel}</span>
            </dd>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '56px 1fr', alignItems: 'end', borderBottom: '2px dotted #3f6b4a33', paddingBottom: 5 }}>
            <dt style={{ font: '800 12px Nunito, sans-serif', color: 'var(--muted)', display: 'flex', alignItems: 'center' }}>
              {footprint}Lugar
            </dt>
            <dd style={{ margin: 0, font: '800 15px/1.3 Nunito, sans-serif', color: 'var(--ink)' }}>{EVENT.placeName}</dd>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '56px 1fr', alignItems: 'end', borderBottom: '2px dotted #3f6b4a33', paddingBottom: 5 }}>
            <dt style={{ font: '800 12px Nunito, sans-serif', color: 'var(--muted)', display: 'flex', alignItems: 'center' }}>
              {footprint}De
            </dt>
            <dd style={{ margin: 0, font: '800 15px/1.3 Nunito, sans-serif', color: 'var(--ink)' }}>{EVENT.parents}</dd>
          </div>
        </dl>

        {/* Action buttons */}
        <div style={{ display: 'grid', gap: 9, marginTop: 16 }}>
          <button
            type="button"
            onClick={onGifts}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              minHeight: 50, borderRadius: 12, border: 0,
              background: 'var(--jungle)', color: '#fff',
              font: "800 18px 'Baloo 2', sans-serif",
              cursor: 'pointer', boxShadow: 'var(--shadow-btn)',
            }}
            onPointerDown={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(3px)'; (e.currentTarget as HTMLElement).style.boxShadow = 'none' }}
            onPointerUp={e => { (e.currentTarget as HTMLElement).style.transform = ''; (e.currentTarget as HTMLElement).style.boxShadow = 'var(--shadow-btn)' }}
          >
            Elegir qué llevo
          </button>
          <button
            type="button"
            onClick={onRSVP}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              minHeight: 50, borderRadius: 12, border: 0,
              background: rsvpDone ? '#7a9e7e' : 'var(--orange)', color: '#fff',
              font: "800 18px 'Baloo 2', sans-serif",
              cursor: 'pointer', boxShadow: 'var(--shadow-btn)',
            }}
            onPointerDown={e => { if (!rsvpDone) { (e.currentTarget as HTMLElement).style.transform = 'translateY(3px)'; (e.currentTarget as HTMLElement).style.boxShadow = 'none' } }}
            onPointerUp={e => { (e.currentTarget as HTMLElement).style.transform = ''; (e.currentTarget as HTMLElement).style.boxShadow = 'var(--shadow-btn)' }}
          >
            {rsvpDone ? '¡Asistencia confirmada ✓' : 'Confirmar asistencia'}
          </button>
          <a
            href={EVENT.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              minHeight: 44, borderRadius: 12,
              background: '#efe6d2', color: 'var(--ink)',
              font: "800 16px 'Baloo 2', sans-serif",
              textDecoration: 'none', boxShadow: 'var(--shadow-btn-alt)',
            }}
          >
            Cómo llegar
          </a>
          <button
            type="button"
            onClick={downloadIcs}
            style={{
              background: 'none', border: 'none',
              textAlign: 'center',
              font: '600 13px Nunito, sans-serif',
              color: 'var(--muted)',
              cursor: 'pointer',
              padding: '6px 0',
            }}
          >
            Agregar al calendario
          </button>
        </div>
      </div>
    </article>
  )
}
