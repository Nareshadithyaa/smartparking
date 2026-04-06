export function CarSVG({ color, glowColor, width = 28, height = 16 }) {
  return (
    <svg width={width} height={height} viewBox="0 0 28 16">
      <rect x="1" y="5" width="26" height="9" rx="3" fill={color} />
      <rect x="5" y="2" width="14" height="6" rx="2" fill={color} />
      <rect x="7" y="3" width="5" height="4" rx="1" fill="#1a1a2e" opacity="0.6" />
      <rect x="13" y="3" width="5" height="4" rx="1" fill="#1a1a2e" opacity="0.6" />
      <circle cx="6" cy="14" r="2.5" fill="#222" />
      <circle cx="6" cy="14" r="1" fill="#555" />
      <circle cx="22" cy="14" r="2.5" fill="#222" />
      <circle cx="22" cy="14" r="1" fill="#555" />
      <rect x="24" y="7" width="3" height="3" rx="1" fill={glowColor} opacity="0.9" />
    </svg>
  )
}

export const PARKED_COLORS = ['#f87171','#fb923c','#a78bfa','#34d399','#e879f9','#38bdf8']

export function randomCarColor() {
  return PARKED_COLORS[Math.floor(Math.random() * PARKED_COLORS.length)]
}
