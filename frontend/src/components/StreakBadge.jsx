export default function StreakBadge({ streak }) {
  if (!streak || streak < 1) return null

  const fire = streak >= 7 ? '🔥' : streak >= 3 ? '✨' : '⚡'
  const color = streak >= 7
    ? { bg: 'rgba(255,160,80,0.15)', text: '#e07030' }
    : streak >= 3
    ? { bg: 'rgba(200,160,255,0.15)', text: '#8060cc' }
    : { bg: 'rgba(180,220,180,0.15)', text: '#40a060' }

  return (
    <span
      className="inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full"
      style={{ background: color.bg, color: color.text }}
      title={`ทำติดต่อกัน ${streak} วัน`}
    >
      {fire} {streak}
    </span>
  )
}
