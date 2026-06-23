import { useRef } from 'react'
import SplitType from 'split-type'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import styles from './Hero.module.css'

export default function Hero() {
  const root = useRef(null)

  useGSAP(
    () => {
      const reduced = prefersReducedMotion()
      const title = root.current.querySelector(`.${styles.title}`)
      const split = new SplitType(title, { types: 'chars,lines' })

      if (reduced) {
        gsap.set(
          [
            split.chars,
            `.${styles.eyebrow}`,
            `.${styles.sub}`,
            `.${styles.actions}`,
            `.${styles.cue}`,
          ],
          { opacity: 1, y: 0 },
        )
        return
      }

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from(`.${styles.eyebrow}`, { y: 24, opacity: 0, duration: 0.6 })
        .from(
          split.chars,
          {
            yPercent: 120,
            opacity: 0,
            rotateZ: 6,
            stagger: 0.022,
            duration: 0.8,
            ease: 'back.out(1.7)',
          },
          '-=0.2',
        )
        .from(
          `.${styles.sub}`,
          { y: 24, opacity: 0, duration: 0.6 },
          '-=0.4',
        )
        .from(
          `.${styles.actions} > *`,
          { y: 20, opacity: 0, stagger: 0.1, duration: 0.5 },
          '-=0.3',
        )
        .from(`.${styles.cue}`, { opacity: 0, y: 10, duration: 0.6 }, '-=0.1')

      return () => split.revert()
    },
    { scope: root },
  )

  return (
    <section id="top" className={styles.hero} ref={root}>
      <div className={styles.inner}>
       <br /> <br />
        <h1 className={styles.title}>
          Churned at dawn,
          <br />
          gone by dusk.
        </h1>
        <p className={styles.sub}>
          Forty-odd litres a day, spun in the back of the shop. When a flavour
          sells out it&rsquo;s gone till tomorrow — that&rsquo;s the whole idea.
        </p>
        <div className={styles.actions}>
          <a className="btn" href="#flavors">
            Build your scoop
          </a>
          <a className={`btn btn--ghost ${styles.ghost}`} href="#menu">
            See today&rsquo;s menu
          </a>
        </div>
      </div>

      <a className={styles.cue} href="#flavors" aria-label="Scroll to build your scoop">
        <span>Scroll to build it</span>
        <svg viewBox="0 0 24 40" width="22" height="38" aria-hidden="true">
          <rect
            x="2"
            y="2"
            width="20"
            height="36"
            rx="10"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle className={styles.cueDot} cx="12" cy="11" r="3" fill="currentColor" />
        </svg>
      </a>
    </section>
  )
}
