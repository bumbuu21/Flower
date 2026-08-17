/**
 * The shop interior, drawn once as a static SVG: warm wall, arched window
 * onto a garden, shelves of vases, hanging plants and a string of lights.
 * Purely decorative — it never intercepts clicks.
 */
export function ShopBackground() {
  return (
    <svg
      className="shop-bg"
      viewBox="0 0 1200 460"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6e7dd" />
          <stop offset="100%" stopColor="#eed6c8" />
        </linearGradient>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cfeaf5" />
          <stop offset="60%" stopColor="#e6f3e4" />
          <stop offset="100%" stopColor="#c9e2bd" />
        </linearGradient>
        <linearGradient id="shelf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c99a6e" />
          <stop offset="100%" stopColor="#a97c55" />
        </linearGradient>
        <radialGradient id="lampGlow">
          <stop offset="0%" stopColor="#ffe6a8" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffe6a8" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1200" height="460" fill="url(#wall)" />

      {/* subtle wall panelling */}
      {Array.from({ length: 16 }, (_, i) => (
        <rect key={i} x={i * 75} y="0" width="2" height="460" fill="#000" opacity="0.03" />
      ))}

      {/* ── arched window onto the garden ── */}
      <g>
        <path d="M420 300V150a180 110 0 0 1 360 0v150z" fill="#e9d3c2" />
        <path d="M432 292V152a168 100 0 0 1 336 0v140z" fill="url(#sky)" />

        {/* garden beyond */}
        <circle cx="500" cy="120" r="26" fill="#fdf3c9" opacity="0.8" />
        <ellipse cx="620" cy="270" rx="120" ry="40" fill="#a8c68f" opacity="0.55" />
        <circle cx="530" cy="235" r="34" fill="#8fb87a" opacity="0.75" />
        <circle cx="560" cy="248" r="26" fill="#7ea86a" opacity="0.7" />
        <circle cx="700" cy="240" r="30" fill="#8fb87a" opacity="0.7" />
        <circle cx="672" cy="252" r="22" fill="#7ea86a" opacity="0.65" />
        {[470, 505, 640, 730, 755].map((x, i) => (
          <g key={x} opacity="0.8">
            <rect x={x} y={262 - i * 3} width="2.5" height="30" fill="#7fa06a" />
            <circle cx={x + 1} cy={260 - i * 3} r="6" fill={['#f2a0bb', '#f6d06a', '#e79ec4', '#f2a0bb', '#f6d06a'][i]} />
          </g>
        ))}

        {/* mullions */}
        <path d="M600 52v240M432 190h336" stroke="#e9d3c2" strokeWidth="10" fill="none" />
        <path d="M432 292V152a168 100 0 0 1 336 0v140z" fill="none" stroke="#dcc0ac" strokeWidth="8" />
      </g>

      {/* ── shelves with vases ── */}
      {[
        { x: 60, y: 210 },
        { x: 900, y: 210 },
      ].map((shelf) => (
        <g key={shelf.x}>
          <rect x={shelf.x} y={shelf.y} width="230" height="14" rx="6" fill="url(#shelf)" />
          <rect x={shelf.x} y={shelf.y + 110} width="230" height="14" rx="6" fill="url(#shelf)" />

          {[0, 1, 2].map((i) => {
            const vx = shelf.x + 32 + i * 72
            const tone = ['#d8a7bd', '#a9c2a1', '#c3b1e0'][i]
            return (
              <g key={i}>
                <path
                  d={`M${vx - 14} ${shelf.y} c0-18 4-26 14-30 10 4 14 12 14 30z`}
                  fill={tone}
                  opacity="0.9"
                />
                <circle cx={vx - 6} cy={shelf.y - 40} r="9" fill="#f0a8c0" />
                <circle cx={vx + 9} cy={shelf.y - 46} r="8" fill="#f2d06b" />
                <circle cx={vx + 1} cy={shelf.y - 56} r="7" fill="#e2607a" />
                <path
                  d={`M${vx} ${shelf.y - 30} v-20`}
                  stroke="#7fa06a"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </g>
            )
          })}
        </g>
      ))}

      {/* ── hanging plants ── */}
      {[160, 1040].map((x) => (
        <g key={x}>
          <path d={`M${x} 0v42`} stroke="#b08a63" strokeWidth="3" />
          <path d={`M${x - 30} 42h60l-8 26h-44z`} fill="#c1875f" />
          {[-22, -8, 8, 22].map((dx, i) => (
            <path
              key={dx}
              d={`M${x + dx} 66 q${dx > 0 ? 14 : -14} ${34 + i * 10} ${dx > 0 ? 4 : -4} ${60 + i * 12}`}
              stroke="#7fa06a"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
          ))}
        </g>
      ))}

      {/* ── string lights ── */}
      <path d="M0 34 Q300 92 600 44 T1200 34" stroke="#c9a98c" strokeWidth="2.5" fill="none" />
      {Array.from({ length: 13 }, (_, i) => {
        const t = i / 12
        const x = t * 1200
        // Rough sample of the swag curve above.
        const y = 34 + Math.sin(t * Math.PI * 2) * 26 + 14
        return (
          <g key={i}>
            <circle cx={x} cy={y} r="16" fill="url(#lampGlow)" />
            <circle cx={x} cy={y} r="5" fill="#ffd98a" />
          </g>
        )
      })}
    </svg>
  )
}
