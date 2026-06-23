import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap'
import styles from './Drizzle.module.css'

const DROPS = [
  { side: 'left', top: '14%', label: 'Hot fudge', color: 'var(--choco)' },
  { side: 'right', top: '37%', label: 'Salted caramel', color: 'var(--mango)' },
  { side: 'left', top: '60%', label: 'Rainbow sprinkles', color: 'var(--blueberry)' },
  { side: 'right', top: '83%', label: 'Toasted coconut', color: 'var(--pistachio)' },
]

const PATH =
  'M200 10 C 40 150, 360 300, 200 460 S 40 740, 200 900 S 360 1180, 200 1390'

export default function Drizzle() {
  const root = useRef(null)
  const pathRef = useRef(null)
  const cherryRef = useRef(null)

  useGSAP(
    () => {
      const reduced = prefersReducedMotion()
      const path = pathRef.current
      const len = path.getTotalLength()
      gsap.set(path, { strokeDasharray: len })

      if (reduced) {
        gsap.set(path, { strokeDashoffset: 0 })
        gsap.set(cherryRef.current, { opacity: 1 })
        gsap.set(`.${styles.drop}`, { opacity: 1, x: 0 })
        return
      }

      gsap.set(path, { strokeDashoffset: len })
      gsap.set(cherryRef.current, { opacity: 1 })

      // draw the drizzle as the section scrolls through
      gsap.to(path, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top 70%',
          end: 'bottom 75%',
          scrub: 0.5,
        },
      })

      // a cherry rides the drizzle, perfectly synced to scroll
      gsap.to(cherryRef.current, {
        motionPath: {
          path,
          align: path,
          alignOrigin: [0.5, 0.5],
          autoRotate: false,
        },
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top 70%',
          end: 'bottom 75%',
          scrub: 0.5,
        },
      })

      // topping labels pop in as the drizzle passes them
      gsap.utils.toArray(`.${styles.drop}`).forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          x: el.dataset.side === 'left' ? -40 : 40,
          duration: 0.6,
          ease: 'back.out(1.6)',
          scrollTrigger: { trigger: el, start: 'top 82%' },
        })
      })
    },
    { scope: root },
  )

  return (
    <section className={styles.section} ref={root}>
      <div className={styles.head}>
        <h2 className={styles.title}>
          Then we <span className={styles.accent}>drizzle.</span>
        </h2>
        <p className={styles.sub}>
          Every cone takes a walk down the topping bar on its way to you.
        </p>
      </div>

      <div className={styles.trail}>
        <svg
          className={styles.svg}
          viewBox="0 0 400 1400"
          fill="none"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="drizzleGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--choco)" />
              <stop offset="50%" stopColor="var(--berry)" />
              <stop offset="100%" stopColor="var(--strawberry)" />
            </linearGradient>
            <filter id="goo">
              <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="b" />
              <feColorMatrix
                in="b"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
              />
            </filter>
          </defs>
          <path
            ref={pathRef}
            d={PATH}
            stroke="url(#drizzleGrad)"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <g ref={cherryRef} filter="url(#goo)">
            <circle r="13" fill="var(--berry)" />
            <circle cx="-4" cy="-4" r="4" fill="rgba(255,255,255,0.7)" />
          </g>
        </svg>

        {DROPS.map((d) => (
          <div
            key={d.label}
            className={`${styles.drop} ${d.side === 'right' ? styles.right : ''}`}
            data-side={d.side}
            style={{ top: d.top }}
          >
            <span className={styles.dropDot} style={{ background: d.color }} />
            <span className={styles.dropLabel}>{d.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
