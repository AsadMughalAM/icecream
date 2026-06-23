import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../lib/gsap'
import styles from './Process.module.css'

const PANELS = [
  {
    n: '01',
    title: 'We churn',
    body: 'Fresh cream and milk meet the day’s fruit at 6am. Low and slow in the batch freezer until it’s silk.',
    bg: 'var(--strawberry)',
  },
  {
    n: '02',
    title: 'We swirl',
    body: 'Ribbons of fudge, jam and praline get folded by hand — never machine-blitzed into oblivion.',
    bg: 'var(--mango)',
  },
  {
    n: '03',
    title: 'We rest',
    body: 'A night in the deep freeze lets the flavour bloom. Patience is the secret ingredient nobody lists.',
    bg: 'var(--blueberry)',
  },
  {
    n: '04',
    title: 'We scoop',
    body: 'You point. We dig. It lands on a fresh-pressed waffle cone, still warm from the iron.',
    bg: 'var(--pistachio)',
  },
]

export default function Process() {
  const root = useRef(null)
  const trackRef = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const panels = gsap.utils.toArray(`.${styles.panel}`)

      const tween = gsap.to(panels, {
        xPercent: -100 * (panels.length - 1),
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          pin: true,
          scrub: 1,
          snap: 1 / (panels.length - 1),
          end: () => '+=' + trackRef.current.offsetWidth,
          invalidateOnRefresh: true,
        },
      })
      return () => {
        tween.scrollTrigger?.kill()
        tween.kill()
        ScrollTrigger.refresh()
      }
    },
    { scope: root },
  )

  return (
    <section id="process" className={styles.section} ref={root}>
      <div className={styles.track} ref={trackRef}>
        {PANELS.map((p, i) => (
          <article
            className={styles.panel}
            key={p.n}
            style={{ '--accent': p.bg }}
          >
            <div className={styles.panelInner}>
              <span className={styles.num} style={{ color: p.bg }}>
                {p.n}
              </span>
              <div className={styles.text}>
                <h3 className={styles.title}>{p.title}</h3>
                <p className={styles.body}>{p.body}</p>
              </div>
            </div>
            {i === 0 && (
              <p className={styles.eyebrow}>How we churn — keep scrolling</p>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
