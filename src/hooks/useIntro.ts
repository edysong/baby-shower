import { useCallback, useRef, RefObject } from 'react'
import { markIntroSeen } from '../lib/guest'

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

export interface UseIntroOpts {
  stageRef:     RefObject<HTMLDivElement | null>
  pteroRef:     RefObject<HTMLDivElement | null>
  framesRef:    RefObject<HTMLDivElement | null>    // .frames div → body-bob translateY
  carriedRef:   RefObject<HTMLDivElement | null>    // .carried div → fall start position
  pf1Ref:       RefObject<HTMLImageElement | null>
  pf2Ref:       RefObject<HTMLImageElement | null>
  pf3Ref:       RefObject<HTMLImageElement | null>
  fallingEggRef: RefObject<HTMLDivElement | null>
  eggRef:       RefObject<HTMLImageElement | null>  // .egg-rest in hatch
  shellTopRef:  RefObject<HTMLImageElement | null>
  shellBotRef:  RefObject<HTMLImageElement | null>
  trexRef:      RefObject<HTMLImageElement | null>  // trex img element
  triCamRef:    RefObject<HTMLDivElement | null>
  flashRef:     RefObject<HTMLDivElement | null>
  nestRef:      RefObject<HTMLImageElement | null>
  onDone: () => void
}

export function useIntro({
  stageRef, pteroRef, framesRef, carriedRef, pf1Ref, pf2Ref, pf3Ref,
  fallingEggRef,
  eggRef, shellTopRef, shellBotRef,
  trexRef, triCamRef, flashRef, nestRef, onDone,
}: UseIntroOpts) {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const anims  = useRef<Animation[]>([])
  const flapRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms))
  }, [])

  const wa = useCallback((el: Element, kf: Keyframe[], opt: KeyframeAnimationOptions) => {
    const a = el.animate(kf, { fill: 'forwards', ...opt })
    anims.current.push(a)
    return a
  }, [])

  const stopFlap = useCallback(() => {
    if (flapRef.current) { clearInterval(flapRef.current); flapRef.current = null }
  }, [])

  const clear = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    anims.current.forEach(a => { try { a.cancel() } catch { /* noop */ } })
    anims.current = []
    stopFlap()
  }, [stopFlap])

  const finish = useCallback(() => {
    clear()
    // finalState: show T-rex at final position, leave letter to App
    if (trexRef.current) trexRef.current.style.transform = 'translate(-50%, 8%)'
    if (shellBotRef.current) shellBotRef.current.style.opacity = '1'
    if (eggRef.current) eggRef.current.style.opacity = '0'
    if (pteroRef.current) pteroRef.current.style.opacity = '0'
    if (fallingEggRef.current) fallingEggRef.current.style.display = 'none'
    markIntroSeen()
    onDone()
  }, [clear, trexRef, shellBotRef, eggRef, pteroRef, fallingEggRef, onDone])

  const play = useCallback(() => {
    clear()
    if (reduce) { finish(); return }

    const stage = stageRef.current
    const ptero = pteroRef.current
    if (!stage || !ptero) { finish(); return }

    // Matching reference: const W=app.clientWidth, pw=ptero.offsetWidth
    const W = stage.clientWidth
    const pw = ptero.offsetWidth || Math.round(W * 0.54)

    // Ptero arrive X: W*0.38 - pw*0.32 (egg hangs roughly over nest centre)
    const stopX = W * 0.38 - pw * 0.32

    // ── Wing flap: SEQ=[0,1,2,1], LIFT=[-6,0,6,0] on frames div ──
    const frameEls = [pf1Ref.current, pf2Ref.current, pf3Ref.current]
    const setFrame = (i: number) =>
      frameEls.forEach((f, fi) => { if (f) f.style.opacity = fi === i ? '1' : '0' })
    setFrame(0)

    const SEQ = [0, 1, 2, 1]
    const LIFT = [-6, 0, 6, 0]
    let flapIdx = 0
    flapRef.current = setInterval(() => {
      flapIdx = (flapIdx + 1) % 4
      setFrame(SEQ[flapIdx])
      if (framesRef.current) framesRef.current.style.transform = `translateY(${LIFT[flapIdx]}px)`
    }, 110)

    // ── Show ptero off-screen, start fly-in ──
    ptero.style.opacity = '1'

    wa(ptero, [
      { transform: `translateX(${-pw - 20}px) translateY(30px)` },
      { transform: `translateX(${stopX}px) translateY(0px)` },
    ], { duration: 2300, delay: 300, easing: 'cubic-bezier(.25,.8,.35,1)' })

    // ── 2700 ms: egg detaches, falls ──
    later(() => {
      const ar = stage.getBoundingClientRect()
      const carried = carriedRef.current
      const egg = eggRef.current
      const fEgg = fallingEggRef.current

      if (!carried || !egg || !fEgg) return

      const er = carried.getBoundingClientRect()
      const hr = egg.getBoundingClientRect()

      // Hide carried, show falling egg at same position
      carried.style.visibility = 'hidden'
      fEgg.style.display = 'block'
      fEgg.style.left = `${er.left - ar.left}px`
      fEgg.style.top  = `${er.top - ar.top}px`
      fEgg.style.width = `${er.width}px`

      // Fall parameters (from reference)
      const tx = (hr.left + hr.width / 2) - (er.left + er.width / 2)
      const ty = hr.top - er.top
      const s  = hr.width / er.width   // egg grows as it settles in nest

      wa(fEgg, [
        { transform: 'translate(0,0) rotate(0deg) scale(1)' },
        { transform: `translate(${tx * 0.4}px,${ty * 0.35}px) rotate(-12deg) scale(${1 + (s - 1) * 0.4})`, offset: 0.35 },
        { transform: `translate(${tx * 0.85}px,${ty * 0.8}px) rotate(8deg) scale(${1 + (s - 1) * 0.85})`, offset: 0.75 },
        { transform: `translate(${tx}px,${ty}px) rotate(0deg) scale(${s})` },
      ], { duration: 1100, easing: 'ease-in' })

      // Ptero exits right
      const curX = new DOMMatrix(getComputedStyle(ptero).transform).m41
      wa(ptero, [
        { transform: `translateX(${curX}px)` },
        { transform: `translateX(${W + 40}px) translateY(-60px)` },
      ], { duration: 1800, easing: 'cubic-bezier(.5,0,.8,.6)' })

      // 1100 ms: hide falling egg, show egg-rest with squash
      later(() => {
        fEgg.style.display = 'none'
        egg.style.opacity = '1'
        wa(egg, [
          { transform: 'translateX(-50%) scale(1.06, 0.9)' },
          { transform: 'translateX(-50%) scale(1)' },
        ], { duration: 220, easing: 'ease-out' })
      }, 1100)

      // 1900 ms: stop flap (ptero has exited)
      later(stopFlap, 1900)

      // 1250 ms: wobble
      later(() => {
        wa(egg, [
          { transform: 'translateX(-50%) rotate(0deg)' },
          { transform: 'translateX(-50%) rotate(-8deg)' },
          { transform: 'translateX(-50%) rotate(8deg)' },
          { transform: 'translateX(-50%) rotate(0deg)', offset: 0.45 },
          { transform: 'translateX(-50%) rotate(0deg)', offset: 0.55 },
          { transform: 'translateX(-50%) rotate(-6deg)' },
          { transform: 'translateX(-50%) rotate(6deg)' },
          { transform: 'translateX(-50%) rotate(0deg)' },
        ], { duration: 800, easing: 'ease-in-out' })

        // 900 ms after wobble: crack
        later(() => {
          egg.style.opacity = '0'
          const sBot = shellBotRef.current
          const sTop = shellTopRef.current
          if (sBot) sBot.style.opacity = '1'
          if (sTop) {
            sTop.style.opacity = '1'
            wa(sTop, [
              { transform: 'translate(0,0) rotate(0deg)', opacity: '1' },
              { transform: 'translate(60px,-140px) rotate(35deg)', opacity: '1', offset: 0.45 },
              { transform: 'translate(95px,-60px) rotate(70deg)', opacity: '0' },
            ], { duration: 800, easing: 'cubic-bezier(.3,.6,.6,1)' })
          }

          // 200 ms: T-rex rises
          later(() => {
            const trex = trexRef.current
            if (trex) {
              wa(trex, [
                { transform: 'translate(-50%, 105%)' },
                { transform: 'translate(-50%, 8%)' },
              ], { duration: 600, easing: 'cubic-bezier(.3,1.5,.5,1)' })

              // 650 ms: T-rex waves
              later(() => {
                if (trexRef.current) {
                  wa(trexRef.current, [
                    { transform: 'translate(-50%, 8%) rotate(0deg)' },
                    { transform: 'translate(-50%, 8%) rotate(-4deg)' },
                    { transform: 'translate(-50%, 8%) rotate(4deg)' },
                    { transform: 'translate(-50%, 8%) rotate(-4deg)' },
                    { transform: 'translate(-50%, 8%) rotate(0deg)' },
                  ], { duration: 700 })
                }
              }, 650)
            }

            // 1000 ms: photo (tri-cam squash + flash → done)
            later(() => {
              const tcam = triCamRef.current
              if (tcam) {
                wa(tcam, [
                  { transform: 'scale(1,1)' },
                  { transform: 'scale(1.03,0.97)' },
                  { transform: 'scale(1,1)' },
                ], { duration: 250 })
              }

              later(() => {
                const flash = flashRef.current
                if (flash) {
                  wa(flash, [
                    { opacity: '0' },
                    { opacity: '0.9', offset: 0.15 },
                    { opacity: '0' },
                  ], { duration: 600, easing: 'ease-out' })
                }
                later(() => { markIntroSeen(); onDone() }, 100)
              }, 220)
            }, 1000)
          }, 200)
        }, 900)       // wobble fired at 2700+1250; crack at 2700+1250+900 = 4850 ms
      }, 1250)        // drop at 2700; wobble at 2700+1250 = 3950 ms
    }, 2700)          // play called at 0; drop at 2700 ms
  }, [
    wa, later, clear, finish, stopFlap,
    stageRef, pteroRef, framesRef, carriedRef, pf1Ref, pf2Ref, pf3Ref,
    fallingEggRef,
    eggRef, shellTopRef, shellBotRef,
    trexRef, triCamRef, flashRef, nestRef, onDone,
  ])

  return { play, finish }
}
