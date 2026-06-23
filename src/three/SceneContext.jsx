import { useEffect, useRef, useState } from 'react'
import { IceCreamScene } from './IceCreamScene'
import { ScrollTrigger, prefersReducedMotion } from '../lib/gsap'
import { SceneCtx } from './sceneStore'

/**
 * Owns the single persistent WebGL canvas (fixed, full-viewport, behind the
 * content). Exposes the IceCreamScene instance through context so sections can
 * wire their own ScrollTriggers to it (stacking, rotation, etc.).
 */
export function SceneProvider({ children }) {
  const canvasRef = useRef(null)
  const sceneRef = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!canvasRef.current) return
    const reduced = prefersReducedMotion()
    const scene = new IceCreamScene(canvasRef.current, {
      reducedMotion: reduced,
    })
    sceneRef.current = scene
    setReady(true)

    const onResize = () => {
      scene.resize()
      ScrollTrigger.refresh()
    }
    window.addEventListener('resize', onResize)

    // pointer parallax (skipped under reduced motion by the scene itself)
    const onPointer = (e) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1
      const y = (e.clientY / window.innerHeight) * 2 - 1
      scene.setPointer(x, y)
    }
    window.addEventListener('pointermove', onPointer)

    // whole-page scroll progress -> rotation + camera drift
    const st = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => scene.setScrollProg(self.progress),
    })

    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointer)
      st.kill()
      scene.dispose()
      sceneRef.current = null
    }
  }, [])

  return (
    <SceneCtx.Provider value={sceneRef}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 1,
          pointerEvents: 'none',
        }}
      />
      {ready && children}
      {!ready && children}
    </SceneCtx.Provider>
  )
}
