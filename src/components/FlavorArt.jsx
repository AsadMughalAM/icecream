/**
 * Parametric SVG scoop illustration — one tidy vector per flavor, fully
 * self-contained (no fetch, no API key). Colours and the crowning topping are
 * driven by props so every card stays on-palette. A soft idle float is applied
 * via CSS (and disabled under prefers-reduced-motion).
 */

const TOPPINGS = {
  cherry: (
    <g>
      <path d="M150 96 q10 -18 22 -22" stroke="#5b8a3a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="150" cy="98" r="10" fill="#e14b6a" />
      <circle cx="146" cy="94" r="3" fill="rgba(255,255,255,0.7)" />
    </g>
  ),
  leaf: (
    <path d="M150 92 q14 -10 26 4 q-16 8 -26 -4 Z" fill="#5b8a3a" />
  ),
  petal: (
    <g>
      <ellipse cx="150" cy="96" rx="13" ry="8" fill="#ffd6e2" />
      <ellipse cx="150" cy="96" rx="5" ry="4" fill="#ff9bb4" />
    </g>
  ),
  shard: (
    <path d="M140 100 L150 78 L158 100 Z" fill="#3a2117" />
  ),
}

export default function FlavorArt({
  base = '#ff9bb4',
  light = '#ffd6e2',
  topping = 'cherry',
  sprinkles = ['#8fd0a6', '#ffc95c', '#b9a8ff'],
  className,
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 300 360"
      role="img"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <radialGradient id={`scoop-${base}`} cx="38%" cy="32%" r="72%">
          <stop offset="0%" stopColor={light} />
          <stop offset="70%" stopColor={base} />
          <stop offset="100%" stopColor={base} />
        </radialGradient>
        <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c98a52" />
          <stop offset="100%" stopColor="#7a4a32" />
        </linearGradient>
      </defs>

      {/* soft halo */}
      <circle cx="150" cy="150" r="118" fill="rgba(255,255,255,0.28)" />

      {/* waffle cone */}
      <g>
        <path d="M112 196 L150 330 L188 196 Z" fill="url(#cone)" />
        <g stroke="rgba(58,33,23,0.45)" strokeWidth="2">
          <path d="M120 206 L150 206" opacity="0.5" />
          <path d="M124 224 L176 224" />
          <path d="M130 248 L170 248" />
          <path d="M136 272 L164 272" />
          <path d="M141 296 L159 296" />
          {/* diagonals */}
          <path d="M116 198 L150 322" opacity="0.4" />
          <path d="M150 322 L184 198" opacity="0.4" />
          <path d="M132 198 L150 270" opacity="0.3" />
          <path d="M168 198 L150 270" opacity="0.3" />
        </g>
      </g>

      {/* scoop with drips */}
      <path
        d="M96 196 q-6 -22 14 -30 q-2 -34 40 -34 q42 0 40 34 q20 8 14 30 q-8 14 -34 12 q-8 10 -20 10 q-12 0 -20 -10 q-26 2 -34 -12 Z"
        fill={`url(#scoop-${base})`}
      />
      {/* glossy highlight */}
      <ellipse cx="132" cy="128" rx="20" ry="13" fill="rgba(255,255,255,0.45)" />

      {/* sprinkles */}
      <g strokeWidth="5" strokeLinecap="round">
        <path d="M120 150 l8 -6" stroke={sprinkles[0]} transform="rotate(20 124 147)" />
        <path d="M168 142 l8 -6" stroke={sprinkles[1]} transform="rotate(-25 172 139)" />
        <path d="M150 168 l8 -6" stroke={sprinkles[2 % sprinkles.length]} transform="rotate(40 154 165)" />
        <path d="M138 118 l7 -5" stroke={sprinkles[1]} transform="rotate(-10 141 115)" />
      </g>

      {TOPPINGS[topping] ?? null}
    </svg>
  )
}
