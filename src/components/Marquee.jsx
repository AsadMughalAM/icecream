import styles from './Marquee.module.css'

const ITEMS = [
  'Strawberry Basil',
  'Burnt Honey',
  'Pistachio',
  'Mango Sticky Rice',
  'Dark Choc Sorbet',
  'Salted Caramel',
  'Vanilla Bean',
  'Lychee Rose',
]

export default function Marquee() {
  const row = [...ITEMS, ...ITEMS]
  return (
    <div className={styles.wrap} aria-hidden="true">
      <div className={styles.track}>
        {row.map((item, i) => (
          <span className={styles.item} key={i}>
            {item}
            <span className={styles.star}>✶</span>
          </span>
        ))}
      </div>
    </div>
  )
}
