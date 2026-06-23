import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from '../lib/gsap'
import styles from './Nav.module.css'

const LINKS = [
  { label: 'Flavors', href: '#flavors' },
  { label: 'How we churn', href: '#process' },
  { label: 'Menu', href: '#menu' },
  { label: 'Find us', href: '#locations' },
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const barRef = useRef(null)

  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 'top -60',
      end: 99999,
      onUpdate: (self) => setScrolled(self.scroll() > 60),
    })
    return () => st.kill()
  }, [])

  return (
    <header
      ref={barRef}
      className={`${styles.nav} ${scrolled ? styles.solid : ''}`}
    >
      <a className={styles.brand} href="#top" aria-label="Dollop home">
        <span className={styles.dot} aria-hidden="true" />
        Dollop
      </a>

      <nav className={styles.links} aria-label="Primary">
        {LINKS.map((l) => (
          <a key={l.href} href={l.href}>
            {l.label}
          </a>
        ))}
      </nav>

      <a className={`btn ${styles.order}`} href="#locations">
        Order a scoop
      </a>

      <button
        className={styles.burger}
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <svg viewBox="0 0 24 24" width="26" height="26">
          <path
            className={`${styles.bun} ${open ? styles.bunTop : ''}`}
            d="M3 7 H21"
          />
          <path
            className={`${styles.bun} ${open ? styles.bunMid : ''}`}
            d="M3 12 H21"
          />
          <path
            className={`${styles.bun} ${open ? styles.bunBot : ''}`}
            d="M3 17 H21"
          />
        </svg>
      </button>

      <div className={`${styles.sheet} ${open ? styles.sheetOpen : ''}`}>
        {LINKS.map((l) => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
        <a className="btn" href="#locations" onClick={() => setOpen(false)}>
          Order a scoop
        </a>
      </div>
    </header>
  )
}
