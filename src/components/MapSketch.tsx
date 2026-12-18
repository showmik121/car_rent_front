/** কাপাসিয়া → ঢাকা রুটের আইসোমেট্রিক শহরের ইলাস্ট্রেশন (আসল ম্যাপ নয়) */
const S = 24 // এক ঘরের মাপ
const N = 10
const ROAD_COLS = [3, 6]
const ROAD_ROWS = [5]
const K = 0.866

const P = (x: number, y: number, z = 0): [number, number] => [(x - y) * K * S, (x + y) * 0.5 * S - z]
const pts = (a: [number, number][]) => a.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')

const hash = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return n - Math.floor(n)
}

type Cell = { x: number; y: number; kind: 'building' | 'tree' | 'park' }

const cells: Cell[] = []
for (let y = 0; y < N; y++) {
  for (let x = 0; x < N; x++) {
    if (ROAD_COLS.includes(x) || ROAD_ROWS.includes(y)) continue
    const h = hash(x, y)
    cells.push({ x, y, kind: h < 0.14 ? 'park' : h < 0.24 ? 'tree' : 'building' })
  }
}
cells.sort((a, b) => a.x + a.y - (b.x + b.y)) // পেছন থেকে সামনে আঁকি

const ROUTE: [number, number][] = [P(3.5, 9.9), P(3.5, 5.5), P(6.5, 5.5), P(6.5, 0.1)]
const ROUTE_D = ROUTE.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')

function Building({ x, y }: { x: number; y: number }) {
  const h = hash(y, x)
  const z = 10 + Math.floor(h * 4) * 9 + (hash(x + 3, y + 1) > 0.8 ? 18 : 0)
  const m = 0.14 // ঘরের কিনারা ছাড়
  const x0 = x + m, x1 = x + 1 - m, y0 = y + m, y1 = y + 1 - m
  const top = [P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)]
  const left = [P(x0, y1, 0), P(x1, y1, 0), P(x1, y1, z), P(x0, y1, z)]
  const right = [P(x1, y0, 0), P(x1, y1, 0), P(x1, y1, z), P(x1, y0, z)]
  const lit = hash(x * 3, y * 7) > 0.72
  const [tx, ty] = P((x0 + x1) / 2, (y0 + y1) / 2, z)
  return (
    <g>
      <polygon points={pts(left)} fill="#303037" />
      <polygon points={pts(right)} fill="#222227" />
      <polygon points={pts(top)} fill="#4A4A52" />
      <polygon points={pts(left)} fill="none" stroke="#3A3A42" strokeWidth=".6" />
      {z > 28 && <polygon points={pts([P(x0 + 0.18, y0 + 0.18, z), P(x1 - 0.18, y0 + 0.18, z), P(x1 - 0.18, y1 - 0.18, z), P(x0 + 0.18, y1 - 0.18, z)])} fill="#3D3D44" />}
      {lit && <circle cx={tx} cy={ty} r="2" fill="#D7F25A" opacity=".85" />}
    </g>
  )
}

function Tree({ x, y }: { x: number; y: number }) {
  const [cx, cy] = P(x + 0.5, y + 0.5, 0)
  return (
    <g>
      <ellipse cx={cx} cy={cy + 1} rx="8" ry="4" fill="#101012" />
      <rect x={cx - 1} y={cy - 8} width="2" height="8" fill="#3A3A40" />
      <circle cx={cx} cy={cy - 12} r="8" fill="#2A3A30" />
      <circle cx={cx - 3} cy={cy - 14} r="5" fill="#34483A" />
    </g>
  )
}

function Car({ x, y, color }: { x: number; y: number; color: string }) {
  const w = 0.16, l = 0.34, z = 5
  const x0 = x - w, x1 = x + w, y0 = y - l, y1 = y + l
  const top = [P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)]
  const right = [P(x1, y0, 0), P(x1, y1, 0), P(x1, y1, z), P(x1, y0, z)]
  const left = [P(x0, y1, 0), P(x1, y1, 0), P(x1, y1, z), P(x0, y1, z)]
  return (
    <g>
      <polygon points={pts(left)} fill={color} opacity=".7" />
      <polygon points={pts(right)} fill={color} opacity=".5" />
      <polygon points={pts(top)} fill={color} />
    </g>
  )
}

export function MapSketch({ className = '', tall = false }: { className?: string; tall?: boolean }) {
  const ground = [P(-1, -1), P(N + 1, -1), P(N + 1, N + 1), P(-1, N + 1)]
  const roads: [number, number][][] = [
    ...ROAD_COLS.map((c) => [P(c, -1), P(c + 1, -1), P(c + 1, N + 1), P(c, N + 1)]),
    ...ROAD_ROWS.map((r) => [P(-1, r), P(N + 1, r), P(N + 1, r + 1), P(-1, r + 1)]),
  ]
  const dashes: [[number, number], [number, number]][] = []
  for (const c of ROAD_COLS) for (let y = -1; y < N + 1; y += 0.9) dashes.push([P(c + 0.5, y), P(c + 0.5, y + 0.45)])
  for (const r of ROAD_ROWS) for (let x = -1; x < N + 1; x += 0.9) dashes.push([P(x, r + 0.5), P(x + 0.45, r + 0.5)])
  const start = ROUTE[0], end = ROUTE[ROUTE.length - 1]

  return (
    <svg viewBox={tall ? '-165 8 330 240' : '-165 56 330 140'} preserveAspectRatio="xMidYMid slice" className={`block h-full w-full ${className}`} role="img" aria-label="কাপাসিয়া থেকে ঢাকার রুট">
      <rect x="-400" y="-100" width="800" height="500" fill="#141417" />
      <polygon points={pts(ground)} fill="#1A1A1E" />
      {roads.map((r, i) => <polygon key={i} points={pts(r)} fill="#2B2B31" />)}
      {dashes.map(([a, b], i) => <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#4A4A52" strokeWidth="1.2" />)}

      {cells.map((c) => c.kind === 'building' ? <Building key={`${c.x}-${c.y}`} x={c.x} y={c.y} /> : c.kind === 'tree' ? <Tree key={`${c.x}-${c.y}`} x={c.x} y={c.y} /> : (
        <polygon key={`${c.x}-${c.y}`} points={pts([P(c.x + 0.1, c.y + 0.1), P(c.x + 0.9, c.y + 0.1), P(c.x + 0.9, c.y + 0.9), P(c.x + 0.1, c.y + 0.9)])} fill="#1F2A23" />
      ))}

      <Car x={3.5} y={8} color="#E9E9E4" />
      <Car x={6.5} y={3} color="#8E8E95" />
      <Car x={3.5} y={3.4} color="#E9E9E4" />
      <Car x={6.5} y={7.4} color="#8E8E95" />

      <path d={ROUTE_D} stroke="#0C0C0D" strokeOpacity=".55" strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={ROUTE_D} stroke="#D7F25A" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />

      <circle cx={start[0]} cy={start[1]} r="9" fill="#fff" />
      <circle cx={start[0]} cy={start[1]} r="3.5" fill="#0C0C0D" />
      <rect x={end[0] - 8} y={end[1] - 8} width="16" height="16" rx="3.5" fill="#D7F25A" stroke="#0C0C0D" strokeWidth="2.4" />

      <rect x={start[0] + 14} y={start[1] - 28} width="70" height="22" rx="11" fill="#2A2A2E" />
      <text x={start[0] + 49} y={start[1] - 13} textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">কাপাসিয়া</text>
      <rect x={end[0] - 62} y={end[1] + 10} width="48" height="22" rx="11" fill="#D7F25A" />
      <text x={end[0] - 38} y={end[1] + 25} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0C0C0D">ঢাকা</text>
    </svg>
  )
}
