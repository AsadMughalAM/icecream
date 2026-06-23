import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../lib/gsap'
import FlavorArt from './FlavorArt'
import styles from './FlavorStack.module.css'

// Image slots are wired for gpt-image-2: drop the generated file at `img`
// (relative to /public) and it replaces the gradient fallback automatically.
const FLAVORS = [
  {
    name: 'Strawberry Basil',
    note: 'Sun-ripe berries, garden basil, a pinch of sea salt.',
    price: '£4.20',
    tags: ['Seasonal', 'Veg'],
    grad: 'linear-gradient(135deg, #ff9bb4, #ff6f95)',
    img: '/flavors/strawberry-basil.png',
    art: { base: '#ff9bb4', light: '#ffe0ea', topping: 'leaf', sprinkles: ['#8fd0a6', '#fff', '#ffc95c'] },
  },
  {
    name: 'Pistachio',
    note: 'Stone-ground Sicilian pistachios, toasted twice.',
    price: '£4.60',
    tags: ['Bestseller', 'Nutty'],
    grad: 'linear-gradient(135deg, #b6e6c4, #79c894)',
    img: '/flavors/pistachio.png',
    art: { base: '#9bd9af', light: '#e6f8ec', topping: 'leaf', sprinkles: ['#7a4a32', '#fff', '#ffc95c'] },
  },
  {
    name: 'Mango Sticky Rice',
    note: 'Alphonso mango, coconut, a swirl of toasted rice.',
    price: '£4.60',
    tags: ['New', 'Vegan'],
    grad: 'linear-gradient(135deg, #ffe08a, #ffbf3f)',
    img: '/flavors/mango-sticky-rice.png',
    art: { base: '#ffd271', light: '#fff2cf', topping: 'cherry', sprinkles: ['#fff', '#ff7e9d', '#8fd0a6'] },
  },
  {
    name: 'Dark Choc Sorbet',
    note: '72% single-origin cacao, water-churned, dairy-free.',
    price: '£4.40',
    tags: ['Vegan', 'Intense'],
    grad: 'linear-gradient(135deg, #8a5a3c, #5b3320)',
    img: '/flavors/dark-choc-sorbet.png',
    art: { base: '#6f4730', light: '#a8714a', topping: 'shard', sprinkles: ['#ffc95c', '#fff', '#ff7e9d'] },
  },
  {
    name: 'Lychee Rose',
    note: 'Floral lychee, a breath of rose, candied petals.',
    price: '£4.80',
    tags: ['Limited', 'Floral'],
    grad: 'linear-gradient(135deg, #d6c2ff, #b9a8ff)',
    img: '/flavors/lychee-rose.png',
    art: { base: '#cdb8ff', light: '#efe7ff', topping: 'petal', sprinkles: ['#ff7e9d', '#fff', '#8fd0a6'] },
  },
]

export default function FlavorStack() {
  const root = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const cards = gsap.utils.toArray(`.${styles.card}`)

      cards.forEach((card, i) => {
        // entrance
        gsap.from(card, {
          y: 80,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 88%' },
        })
        // gently scale the card back as the next one docks on top of it
        if (i < cards.length - 1) {
          gsap.to(card.querySelector(`.${styles.inner}`), {
            scale: 0.94,
            ease: 'none',
            scrollTrigger: {
              trigger: cards[i + 1],
              start: 'top bottom',
              end: 'top top',
              scrub: true,
            },
          })
        }
      })
      return () => ScrollTrigger.refresh()
    },
    { scope: root },
  )

  return (
    <section id="menu" className={styles.section} ref={root}>
      <div className={styles.head}>
        <p className="eyebrow">The line-up</p>
        <h2 className={styles.title}>
          Eight on rotation.
          <br />
          Five that never leave.
        </h2>
      </div>

      <div className={styles.stack}>
        {FLAVORS.map((f, i) => (
          <article
            className={styles.card}
            key={f.name}
            style={{ '--i': i }}
          >
            <div className={styles.inner}>
              <div className={styles.media} style={{ background: f.grad }}>
                {/* Default art is a bespoke SVG scoop (always available). A real
                    photo at public${f.img} (Unsplash / gpt-image-2) layers on top
                    if present; onError hides it so the SVG shows through. */}
                <FlavorArt className={styles.art} {...f.art} />
                <img
                  className={styles.mediaImg}
                  src={f.img}
                  alt={`A scoop of ${f.name}`}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
              </div>
              <div className={styles.body}>
                <div className={styles.tags}>
                  {f.tags.map((t) => (
                    <span className="chip" key={t}>
                      {t}
                    </span>
                  ))}
                </div>
                <h3 className={styles.flavor}>{f.name}</h3>
                <p className={styles.note}>{f.note}</p>
                <div className={styles.foot}>
                  <span className={styles.price}>{f.price}</span>
                  <a className={`btn ${styles.add}`} href="#locations">
                    Add a scoop
                  </a>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
