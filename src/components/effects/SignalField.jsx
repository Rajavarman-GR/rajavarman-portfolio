import { useId, memo } from 'react'

function SignalField({ variant = 0 }) {
  const field = useId()
  const rows = Array.from({ length: 70 }, (_, row) => {
    const glyphs = Array.from({ length: 112 }, (_, col) => {
      const x = (col - 56) / 49
      const y = (row - 35) / 32
      if (variant === 1) {
        const trunk = Math.abs(y) < .035 && Math.abs(x) < .81
        const spur = Math.abs(Math.abs(x) - .62) < .025 && Math.abs(y) < .58
        const node = Math.hypot(Math.abs(x) - .62, Math.abs(y) - .58)
        if (node < .15) return node > .10 ? '#' : '+'
        return trunk || spur ? '+' : ' '
      }
      if (variant === 2) {
        const lane = (row + Math.round(5 * Math.sin(x * 4))) % 10
        return lane < 3 && (col + row) % 18 < 13 ? ':+#'[lane] || ' ' : ' '
      }
      const wave = Math.sin(x * 4 + variant) * .34
      const radius = Math.hypot(x, (y - wave) * 1.35)
      const light = Math.cos(radius * 39 + x * 5)
      return radius < 1 && light > -.36 ? '·:+*#@'[Math.min(5, Math.floor((light + .36) * 4))] : ' '
    }).join('')
    return <text key={row} x="0" y={row * 7 + 7}>{glyphs}</text>
  })
  return <svg className="signal-field" aria-hidden="true" viewBox="0 0 560 500"><defs><linearGradient id={field} x2="1" y2=".7"><stop stopColor="#72876a"/><stop offset=".47" stopColor="#dfd29f"/><stop offset="1" stopColor="#a47848"/></linearGradient></defs><g fill={`url(#${field})`} fontFamily="monospace" fontSize="8.3" xmlSpace="preserve">{Array.from({length:7},(_,i)=><g key={i} data-band={i}>{rows.slice(i*10,i*10+10)}</g>)}</g></svg>
}


export default memo(SignalField)
