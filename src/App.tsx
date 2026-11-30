import { useCallback, useEffect, useRef, useState } from 'react'
import { DinoScene } from './components/Scene/DinoScene'
import { Letter } from './components/Letter/Letter'
import { GiftIntro } from './components/Gifts/GiftIntro'
import { GiftList } from './components/Gifts/GiftList'
import { RSVPForm } from './components/RSVP/RSVPForm'
import { AdminView } from './components/Admin/AdminView'
import { useRSVP } from './hooks/useRSVP'

const ADMIN_KEY = 'nico'
const isAdmin = new URLSearchParams(window.location.search).get('admin') === ADMIN_KEY
import { useIntro } from './hooks/useIntro'
import { hasSeenIntro } from './lib/guest'

import ptero1Src from './assets/img/intro/ptero-1-up.webp'
import ptero2Src from './assets/img/intro/ptero-2-mid.webp'
import ptero3Src from './assets/img/intro/ptero-3-down.webp'
import eggSrc    from './assets/img/intro/egg.webp'

type Phase = 'intro' | 'letter' | 'gifts'

export default function App() {
  const [phase, setPhase] = useState<Phase>(() => hasSeenIntro() ? 'letter' : 'intro')
  const [showGifts, setShowGifts] = useState(false)
  const [showGiftIntro, setShowGiftIntro] = useState(false)
  const [showRSVP, setShowRSVP] = useState(false)
  const { status: rsvpStatus } = useRSVP()

  const stageRef = useRef<HTMLDivElement>(null)

  // Pterodactyl — container, bob-div, frames-div, 3 frame imgs, carried egg
  const pteroRef    = useRef<HTMLDivElement>(null)
  const framesRef   = useRef<HTMLDivElement>(null)   // .frames div → receives body-bob translateY
  const carriedRef  = useRef<HTMLDivElement>(null)   // .carried div → becomes the fall start position
  const pf1Ref      = useRef<HTMLImageElement>(null)
  const pf2Ref      = useRef<HTMLImageElement>(null)
  const pf3Ref      = useRef<HTMLImageElement>(null)

  // Flying egg overlay (temporary during drop)
  const fallingEggRef = useRef<HTMLDivElement>(null)

  // Hatch elements inside nest (passed to DinoScene + useIntro)
  const eggRef     = useRef<HTMLImageElement>(null)   // .egg-rest
  const shellTopRef = useRef<HTMLImageElement>(null)
  const shellBotRef = useRef<HTMLImageElement>(null)
  const trexRef    = useRef<HTMLImageElement>(null)   // trex img directly

  // Scene shared refs
  const nestRef   = useRef<HTMLImageElement>(null)
  const triCamRef = useRef<HTMLDivElement>(null)
  const flashRef  = useRef<HTMLDivElement>(null)

  const handleIntroEnd = useCallback(() => setPhase('letter'), [])

  const { play, finish } = useIntro({
    stageRef,
    pteroRef, framesRef, carriedRef, pf1Ref, pf2Ref, pf3Ref,
    fallingEggRef,
    eggRef, shellTopRef, shellBotRef,
    trexRef, triCamRef, flashRef, nestRef,
    onDone: handleIntroEnd,
  })

  useEffect(() => {
    if (phase === 'intro') {
      const t = setTimeout(play, 250)
      return () => clearTimeout(t)
    }
  }, [phase, play])

  const replay = useCallback(() => {
    setPhase('intro')
    setShowGifts(false)
  }, [])

  if (isAdmin) return (
    <div style={{ maxWidth: 480, margin: '0 auto', height: '100svh', position: 'relative', overflow: 'hidden', background: 'var(--paper)' }}>
      <AdminView />
    </div>
  )

  return (
    <div
      ref={stageRef}
      style={{
        position: 'relative',
        margin: '0 auto',
        width: '100%',
        maxWidth: 480,
        height: '100svh',
        minHeight: 620,
        overflow: 'hidden',
        background: 'var(--paper)',
        isolation: 'isolate',
      }}
    >
      {/* Static dino scene — leaves, brachio, nest+hatch, tri-camera */}
      <DinoScene
        nestRef={nestRef}
        triCamRef={triCamRef}
        eggRef={eggRef}
        shellTopRef={shellTopRef}
        shellBotRef={shellBotRef}
        trexRef={trexRef}
      />

      {/* Pterodactyl — z:9, top:15%, width:54% */}
      <div
        ref={pteroRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '15%',
          left: 0,
          width: '54%',
          zIndex: 9,
          opacity: 0,
          pointerEvents: 'none',
          transform: 'translateX(-200%)',
          willChange: 'transform',
        }}
      >
        {/* Bob div — has tilt animation; contains carried (behind) + frames (in front) */}
        <div className="ptero-bob">
          {/* Carried egg — z:-1, behind frames, swings */}
          <div
            ref={carriedRef}
            className="egg-carried"
            style={{
              position: 'absolute',
              left: '32%',
              top: '70%',
              width: '26%',
              transform: 'translateX(-50%)',
              zIndex: -1,
            }}
          >
            <img src={eggSrc} alt="" decoding="async" width={565} height={732}
              style={{ width: '100%', height: 'auto', display: 'block' }} />
          </div>

          {/* Frames — determines bob height via aspect-ratio */}
          <div
            ref={framesRef}
            style={{ position: 'relative', width: '100%', aspectRatio: '738/901' }}
          >
            <img ref={pf1Ref} src={ptero1Src} alt="" decoding="async" width={738} height={901}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 1 }} />
            <img ref={pf2Ref} src={ptero2Src} alt="" decoding="async" width={738} height={901}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0 }} />
            <img ref={pf3Ref} src={ptero3Src} alt="" decoding="async" width={738} height={901}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0 }} />
          </div>
        </div>
      </div>

      {/* Flying egg (detached from ptero, falls to nest) — z:9 */}
      <div
        ref={fallingEggRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          zIndex: 9,
          display: 'none',
          pointerEvents: 'none',
        }}
      >
        <img src={eggSrc} alt="" decoding="async" width={565} height={732}
          style={{ width: '100%', height: 'auto', display: 'block' }} />
      </div>

      {/* Flash overlay — z:30 */}
      <div
        ref={flashRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: '#fff',
          opacity: 0,
          zIndex: 30,
          pointerEvents: 'none',
        }}
      />

      {/* Letter card — z:20 */}
      <Letter
        show={phase !== 'intro'}
        onGifts={() => setShowGiftIntro(true)}
        onRSVP={() => setShowRSVP(true)}
        rsvpDone={rsvpStatus === 'done'}
      />

      {/* Gift intro page — z:25, slides in from right */}
      <GiftIntro
        show={showGiftIntro}
        onClose={() => setShowGiftIntro(false)}
        onView={() => { setShowGiftIntro(false); setShowGifts(true) }}
      />

      {/* Gift list bottom sheet — z:30 */}
      <GiftList
        show={showGifts}
        onBack={() => setShowGifts(false)}
      />

      {/* RSVP form — z:26 */}
      <RSVPForm
        show={showRSVP}
        onClose={() => setShowRSVP(false)}
      />

      {/* Skip button — z:40 */}
      {phase === 'intro' && (
        <button
          type="button"
          onClick={finish}
          style={{
            position: 'absolute',
            bottom: 'calc(14px + env(safe-area-inset-bottom))',
            right: 14,
            zIndex: 40,
            minHeight: 44,
            padding: '0 16px',
            borderRadius: 999,
            border: '2px solid var(--jungle)',
            background: '#fffdf9e6',
            color: 'var(--jungle)',
            font: '800 14px Nunito, sans-serif',
            cursor: 'pointer',
          }}
        >
          Saltar
        </button>
      )}

      {/* Replay button — z:40 */}
      {phase === 'letter' && (
        <button
          type="button"
          onClick={replay}
          style={{
            position: 'absolute',
            bottom: 'calc(14px + env(safe-area-inset-bottom))',
            right: 14,
            zIndex: 40,
            minHeight: 44,
            padding: '0 16px',
            borderRadius: 999,
            border: '2px solid var(--jungle)',
            background: '#fffdf9e6',
            color: 'var(--jungle)',
            font: '800 14px Nunito, sans-serif',
            cursor: 'pointer',
          }}
        >
          Ver de nuevo
        </button>
      )}
    </div>
  )
}
