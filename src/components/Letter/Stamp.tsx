import triceratopsSrc from '../../assets/img/personajes/triceratops.webp'

export function Stamp() {
  return (
    <div style={{
      position: 'relative',
      flexShrink: 0,
      width: 62,
      height: 74,
      padding: 5,
      /* perforated sage border */
      background: `radial-gradient(circle, var(--paper) 2.6px, var(--sage) 3.1px) -1px -1px / 9px 9px`,
      transform: 'rotate(4deg)',
      boxShadow: '0 2px 4px #3f6b4a30',
    }}>
      <div style={{
        width: '100%',
        height: '100%',
        background: 'var(--mint)',
        display: 'grid',
        placeItems: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <img
          src={triceratopsSrc}
          alt=""
          decoding="async"
          width={596}
          height={821}
          style={{ width: '90%', height: 'auto', display: 'block' }}
        />
        <small style={{
          position: 'absolute',
          bottom: 1,
          right: 3,
          font: '800 9px Nunito, sans-serif',
          color: 'var(--jungle)',
        }}>$1</small>
      </div>
    </div>
  )
}
