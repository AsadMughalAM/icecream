import styles from './Footer.module.css'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <div className={styles.lead}>
          <p className="eyebrow">Come say hello</p>
          <h2 className={styles.headline}>
            Big feelings,
            <br />
            small batches.
          </h2>
          <a className={`btn ${styles.cta}`} href="#locations">
            Find your nearest scoop
          </a>
          <div className={styles.socials}>
            <a href="https://instagram.com" target="_blank" rel="noreferrer">
              Instagram
            </a>
            <a href="https://tiktok.com" target="_blank" rel="noreferrer">
              TikTok
            </a>
            <a href="mailto:hi@dollop.cream">hi@dollop.cream</a>
          </div>
        </div>

        <nav className={styles.cols} aria-label="Footer">
          <div>
            <h4 className={styles.col}>Visit</h4>
            <a href="#locations">Shoreditch</a>
            <a href="#locations">Soho</a>
            <a href="#locations">Peckham</a>
          </div>
          <div>
            <h4 className={styles.col}>More</h4>
            <a href="#flavors">Flavors</a>
            <a href="#process">How we churn</a>
            <a href="#menu">Full menu</a>
          </div>
          <div>
            <h4 className={styles.col}>Say hi</h4>
            <a href="https://instagram.com" target="_blank" rel="noreferrer">
              Instagram
            </a>
            <a href="mailto:hi@dollop.cream">hi@dollop.cream</a>
            <a href="tel:+442070000000">020 7000 0000</a>
          </div>
        </nav>
      </div>

      <div className={styles.wordmark} aria-hidden="true">
        Dollop<span className={styles.wordDot}>.</span>
      </div>

      <div className={styles.legal}>
        <p>© {new Date().getFullYear()} Dollop Ice Cream Co.</p>
        <p>No franchises, no freezer aisle — just the three shops.</p>
        <p className={styles.backTop}>
          <a href="#top">Back to top ↑</a>
        </p>
      </div>
    </footer>
  )
}
