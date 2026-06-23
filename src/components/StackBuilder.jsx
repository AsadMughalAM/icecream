import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../lib/gsap'
import { useScene } from '../three/sceneStore'
import styles from './StackBuilder.module.css'

const STEPS = [
  {
    n: '01',
    flavor: 'Strawberry Basil',
    color: 'var(--strawberry)',
    title: 'First, the base.',
    body: 'Sun-ripe strawberries folded with a whisper of garden basil. Bright, jammy, the scoop everything else is built on.',
  },
  {
    n: '02',
    flavor: 'Pistachio',
    color: 'var(--pistachio)',
    title: 'Then, the heart.',
    body: 'Sicilian pistachios, slow-toasted and stone-ground. Rich, savoury-sweet, the middle that holds it all together.',
  },
  {
    n: '03',
    flavor: 'Mango Sticky Rice',
    color: 'var(--mango)',
    title: 'Top it off.',
    body: 'Alphonso mango swirled with coconut sticky rice — and yes, a cherry. Because a stack without a crown is just a snack.',
  },
]

export default function StackBuilder() {
  const root = useRef(null)
  const sceneRef = useScene()

  useGSAP(
    () => {
      const reduced = prefersReducedMotion()
      const steps = gsap.utils.toArray(`.${styles.step}`)

      if (reduced) {
        gsap.set(steps, { opacity: 1, position: 'relative' })
        sceneRef.current?.setStackTarget(1)
        return
      }

      // autoAlpha toggles visibility too, so a faded-out step can't overlap
      // the active one. Out finishes before the next In starts → only one shows.
      gsap.set(steps[0], { autoAlpha: 1, y: 0 })
      gsap.set([steps[1], steps[2]], { autoAlpha: 0, y: 30 })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: '+=240%',
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            // start where the hero left off (one scoop) and build to full
            sceneRef.current?.setStackTarget(0.22 + self.progress * 0.78)
          },
        },
      })

      tl.to(steps[0], { autoAlpha: 0, y: -30, duration: 0.1, ease: 'power1.in' }, 0.3)
        .fromTo(
          steps[1],
          { autoAlpha: 0, y: 30 },
          { autoAlpha: 1, y: 0, duration: 0.12, ease: 'power1.out' },
          0.42,
        )
        .to(steps[1], { autoAlpha: 0, y: -30, duration: 0.1, ease: 'power1.in' }, 0.62)
        .fromTo(
          steps[2],
          { autoAlpha: 0, y: 30 },
          { autoAlpha: 1, y: 0, duration: 0.12, ease: 'power1.out' },
          0.74,
        )

      return () => {
        tl.scrollTrigger?.kill()
        tl.kill()
        ScrollTrigger.refresh()
      }
    },
    { scope: root },
  )

  return (
    <section id="flavors" className={styles.section} ref={root}>
      <div className={styles.grid}>
        <div className={styles.copy}>
          <p className="eyebrow">Build your scoop</p>
          <div className={styles.stepStage}>
            {STEPS.map((s) => (
              <article className={styles.step} key={s.n}>
                <span className={styles.num} style={{ color: s.color }}>
                  {s.n}
                </span>
                <h2 className={styles.title}>{s.title}</h2>
                <p className={styles.flavor} style={{ color: s.color }}>
                  {s.flavor}
                </p>
                <p className={styles.body}>{s.body}</p>
              </article>
            ))}
          </div>
          <p className={styles.hint}>Keep scrolling. The cone&rsquo;s still going up.</p>
        </div>
        {/* the right half is intentionally empty: the live 3D cone lives here */}
        <div className={styles.stageSpace} aria-hidden="true" />
      </div>
    </section>
  )
}
