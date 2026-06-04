type DotColor = 'green' | 'amber' | 'red' | 'slate'

const DOT_STYLES: Record<DotColor, string> = {
  green: 'bg-green-400',
  amber: 'bg-amber-400',
  red:   'bg-red-500 animate-pulse-red',
  slate: 'bg-slate-500',
}

export function StatusDot({ color, size = 10 }: { color: DotColor; size?: number }) {
  return (
    <span
      className={`inline-block rounded-full ${DOT_STYLES[color]}`}
      style={{ width: size, height: size }}
    />
  )
}
