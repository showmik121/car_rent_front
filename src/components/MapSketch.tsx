/** কাপাসিয়া → ঢাকা রুটের আঁকা ম্যাপ (আসল ম্যাপ নয়) */
const BLOCKS: [number, number, number, number][] = [
  [10, 10, 70, 40], [92, 8, 50, 30], [150, 4, 60, 26], [230, 60, 60, 34], [300, 52, 40, 46],
  [20, 62, 56, 30], [96, 92, 60, 40], [176, 100, 70, 36], [262, 108, 60, 30], [222, 6, 40, 22],
]
/** লম্বা ম্যাপের জন্য ওপরে-নিচে বাড়তি ব্লক */
const EXTRA_BLOCKS: [number, number, number, number][] = [
  [8, -44, 60, 34], [80, -48, 70, 30], [162, -40, 50, 32], [226, -46, 64, 36], [300, -42, 40, 30],
  [14, 146, 64, 36], [92, 150, 52, 34], [160, 146, 70, 40], [244, 150, 48, 34], [300, 146, 40, 38],
]
const ROUTE = 'M24 118 C 70 112 100 70 160 74 S 250 40 300 28'

export function MapSketch({ className = '', tall = false }: { className?: string; tall?: boolean }) {
  const blocks = tall ? [...BLOCKS, ...EXTRA_BLOCKS] : BLOCKS
  return (
    <svg viewBox={tall ? '0 -50 330 240' : '0 0 330 140'} preserveAspectRatio="xMidYMid slice" className={`block h-full w-full ${className}`} role="img" aria-label="কাপাসিয়া থেকে ঢাকার রুট">
      <rect y="-60" width="330" height="260" fill="#18181B" />
      {blocks.map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} rx="6" fill="#232327" stroke="#303036" />
          {i % 3 === 0 &&
            Array.from({ length: Math.floor((w - 12) / 7) }, (_, k) => (
              <path key={k} d={`M${x + 6 + k * 7} ${y + h - 5} l6 -8`} stroke="#3C3C43" />
            ))}
        </g>
      ))}
      <path d="M112 -60 L156 200" stroke="#2C2C31" strokeWidth="10" />
      <path d="M-10 52 C 80 54 220 42 340 44" stroke="#2C2C31" strokeWidth="8" fill="none" />
      <path d={ROUTE} stroke="#2C2C31" strokeWidth="14" fill="none" strokeLinecap="round" />
      <path d={ROUTE} stroke="#D7F25A" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="62" cy="30" r="9" fill="#24302A" stroke="#33443A" />
      <circle cx="278" cy="120" r="8" fill="#24302A" stroke="#33443A" />
      <circle cx="24" cy="118" r="9" fill="#fff" />
      <circle cx="24" cy="118" r="3.5" fill="#0C0C0D" />
      <rect x="292" y="20" width="16" height="16" rx="3" fill="#D7F25A" stroke="#0C0C0D" strokeWidth="2.2" />
      <rect x="38" y="96" width="70" height="22" rx="11" fill="#2A2A2E" />
      <text x="73" y="111" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">কাপাসিয়া</text>
      <rect x="236" y="38" width="48" height="22" rx="11" fill="#D7F25A" />
      <text x="260" y="53" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0C0C0D">ঢাকা</text>
    </svg>
  )
}
