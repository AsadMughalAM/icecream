import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap'

/**
 * Mounts Lenis smooth scrolling and binds it to GSAP's ticker so ScrollTrigger
 * stays perfectly in sync. Returns nothing — it's a side-effect hook mounted
 * once at the app root. Respects prefers-reduced-motion (skips smoothing).
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) {
      // Native scroll, but still let ScrollTrigger drive scroll-linked things.
      ScrollTrigger.refresh()
      return
    }

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
      lerp: 0.1,
    })

    lenis.on('scroll', ScrollTrigger.update)

    const raf = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    // Recalculate once fonts/layout settle.
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    const t = setTimeout(refresh, 600)

    return () => {
      lenis.destroy()
      gsap.ticker.remove(raf)
      window.removeEventListener('load', refresh)
      clearTimeout(t)
    }
  }, [])
}
