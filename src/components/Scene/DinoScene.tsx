import '../../styles/animations.css'
import React from 'react'

import leavesTop    from '../../assets/img/escena/leaves-top.webp'
import leavesBottom from '../../assets/img/escena/leaves-bottom.webp'
import brachio      from '../../assets/img/personajes/brachio.webp'
import triCamera    from '../../assets/img/personajes/tri-camera.webp'
import nestImg      from '../../assets/img/intro/nest.webp'
import eggImg       from '../../assets/img/intro/egg.webp'
import shellTopImg  from '../../assets/img/intro/shell-top.webp'
import shellBotImg  from '../../assets/img/intro/shell-bottom.webp'
import trexImg      from '../../assets/img/intro/trex.webp'
import fp1          from '../../assets/img/decor/footprint-1.webp'
import fp2          from '../../assets/img/decor/footprint-2.webp'

interface DinoSceneProps {
  nestRef?:    React.Ref<HTMLImageElement>
  triCamRef?:  React.Ref<HTMLDivElement>
  triCamVisible?: boolean
  eggRef?:     React.Ref<HTMLImageElement>   // .egg-rest
  shellTopRef?: React.Ref<HTMLImageElement>  // .shell-top
  shellBotRef?: React.Ref<HTMLImageElement>  // .shell-bottom
  trexRef?:    React.Ref<HTMLImageElement>   // .trex img
}

export function DinoScene({
  nestRef, triCamRef, triCamVisible = true,
  eggRef, shellTopRef, shellBotRef, trexRef,
}: DinoSceneProps) {
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} aria-hidden="true">

      {/* Paper texture background */}
      <div style={{ position: 'absolute', inset: 0, background: 'var(--paper)' }}>
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.06, pointerEvents: 'none' }}>
          <defs>
            <filter id="paper-noise">
              <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={3} stitchTiles="stitch"/>
            </filter>
          </defs>
          <rect width="100%" height="100%" filter="url(#paper-noise)"/>
        </svg>
      </div>

      {/* Leaves TOP — z:6, wrapper div gets transform+animation */}
      <div className="leaves-top" style={{ position: 'absolute', top: 0, left: 0, width: '100%', zIndex: 6 }}>
        <img src={leavesTop} alt="" decoding="async" width={768} height={1376} />
      </div>

      {/* Brachio — z:5, behind leaves-bottom */}
      <img src={brachio} alt="" decoding="async" width={585} height={857}
        style={{ position: 'absolute', right: '-9%', bottom: '16%', width: '30%', height: 'auto', zIndex: 5 }} />

      {/* Leaves BOTTOM — z:6 */}
      <div className="leaves-bottom" style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', zIndex: 6 }}>
        <img src={leavesBottom} alt="" decoding="async" width={768} height={1376} />
      </div>

      {/* Footprints — z:7 */}
      <img src={fp1} alt="" decoding="async" width={90} height={100}
        style={{ position: 'absolute', left: '36%', bottom: '7%', width: '22px', opacity: 0.7, zIndex: 7, transform: 'rotate(-20deg)' }} />
      <img src={fp2} alt="" decoding="async" width={90} height={100}
        style={{ position: 'absolute', left: '44%', bottom: '4%', width: '22px', opacity: 0.7, zIndex: 7, transform: 'rotate(-10deg)' }} />

      {/* Nest wrapper — z:7 */}
      <div style={{ position: 'absolute', left: '50%', bottom: '8%', width: '46%', transform: 'translateX(-40%)', zIndex: 7 }}>
        <img ref={nestRef} src={nestImg} alt="" decoding="async" width={665} height={555}
          style={{ width: '100%', height: 'auto', display: 'block' }} />

        {/* Hatch — anchored over the nest bowl */}
        <div style={{ position: 'absolute', left: '50%', bottom: '30%', width: '52%', transform: 'translateX(-50%)', aspectRatio: '612/649' }}>

          {/* T-rex clip — overflow hidden, extends 20% each side, 190% tall */}
          <div style={{ position: 'absolute', left: '-20%', right: '-20%', bottom: '30%', height: '190%', overflow: 'hidden', zIndex: 2 }}>
            <img
              ref={trexRef}
              src={trexImg}
              alt="" decoding="async" width={523} height={695}
              style={{ position: 'absolute', left: '50%', bottom: 0, width: '66%', height: 'auto', transform: 'translate(-50%, 105%)' }}
            />
          </div>

          {/* Shell bottom (stays, hidden until crack) */}
          <img ref={shellBotRef} src={shellBotImg} alt="" decoding="async" width={612} height={649}
            style={{ position: 'absolute', inset: 'auto 0 0 0', width: '100%', height: 'auto', zIndex: 3, opacity: 0 }} />

          {/* Shell top (flies away on crack) */}
          <img ref={shellTopRef} src={shellTopImg} alt="" decoding="async" width={630} height={532}
            style={{ position: 'absolute', left: '2%', bottom: '52%', width: '100%', height: 'auto', zIndex: 4, opacity: 0 }} />

          {/* Egg at rest (hidden until it lands) */}
          <img ref={eggRef} src={eggImg} alt="" decoding="async" width={565} height={732}
            style={{ position: 'absolute', left: '50%', bottom: '6%', width: '92%', height: 'auto', transform: 'translateX(-50%)', transformOrigin: '50% 100%', zIndex: 5, opacity: 0 }} />
        </div>
      </div>

      {/* Tri-camera — z:10, in front of nest+egg */}
      <div
        ref={triCamRef}
        style={{
          position: 'absolute', left: '1%', bottom: '1.5%', width: '34%',
          zIndex: 10, transformOrigin: '50% 100%',
          opacity: triCamVisible ? 1 : 0, transition: 'opacity .2s',
        }}
      >
        <img src={triCamera} alt="" decoding="async" width={681} height={1259}
          style={{ width: '100%', height: 'auto', display: 'block' }} />
      </div>
    </div>
  )
}
