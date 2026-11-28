import { useEffect, useState } from 'react'

interface ToastProps {
  message: string
  onDone: () => void
}

export function Toast({ message, onDone }: ToastProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true))
    const t = setTimeout(() => {
      setVisible(false)
      setTimeout(onDone, 300)
    }, 2600)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'fixed',
        bottom: 'calc(80px + env(safe-area-inset-bottom))',
        left: '50%',
        transform: `translateX(-50%) translateY(${visible ? 0 : 20}px)`,
        opacity: visible ? 1 : 0,
        transition: 'transform .3s, opacity .3s',
        background: 'var(--navy)',
        color: '#fff',
        font: '600 15px Nunito, sans-serif',
        padding: '10px 20px',
        borderRadius: 999,
        boxShadow: '0 4px 16px #34465e44',
        zIndex: 20,
        whiteSpace: 'nowrap',
      }}
    >
      {message}
    </div>
  )
}
