import { useState } from 'react'
import styles from './Locations.module.css'

export default function Locations() {
  const [sent, setSent] = useState(false)

  return (
    <section id="locations" className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.intro}>
          <p className="eyebrow">Find us</p>
          <h2 className={styles.title}>
            Three doors.
            <br />
            One very long queue.
          </h2>
          <p className={styles.sub}>
            We scoop where the people are. Roll up, or order ahead and skip
            straight to the good part.
          </p>
        </div>

        <form
          className={styles.notify}
          onSubmit={(e) => {
            e.preventDefault()
            setSent(true)
          }}
        >
          <label htmlFor="email" className={styles.notifyLabel}>
            First dibs on Friday&rsquo;s flavour drop.
          </label>
          <div className={styles.field}>
            <input
              id="email"
              type="email"
              required
              placeholder="you@scoop.com"
              autoComplete="email"
              className={styles.input}
              disabled={sent}
            />
            <button className="btn" type="submit" disabled={sent}>
              {sent ? 'You’re in ✓' : 'Notify me'}
            </button>
          </div>
          {sent && (
            <p className={styles.ok} role="status">
              Sweet — check your inbox for a welcome scoop.
            </p>
          )}
        </form>
      </div>
    </section>
  )
}
