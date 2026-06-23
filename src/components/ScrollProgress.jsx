import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'

/** Thin berry progress bar pinned to the top of the viewport. */
export default function ScrollProgress() {
  const ref = useRef(null)
  useGSAP(() => {
    gsap.to(ref.current, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.3,
      },
    })
    return () => ScrollTrigger.getAll().forEach((t) => t.vars.id === 'prog' && t.kill())
  })
  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        height: 4,
        width: '100%',
        transformOrigin: 'left center',
        transform: 'scaleX(0)',
        background:
          'linear-gradient(90deg, var(--strawberry), var(--mango), var(--pistachio))',
        zIndex: 200,
      }}
    />
  )
}
