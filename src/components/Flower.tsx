/** A hand-drawn style blossom: two rings of translucent petals. */
export default function Flower({ className, color = 'var(--blush)' }: { className?: string; color?: string }) {
  return (
    <svg className={className} viewBox="-50 -50 100 100" aria-hidden="true">
      {[0, 1].map((ring) => (
        <g key={ring} transform={`rotate(${ring * 36}) scale(${1 - ring * 0.4})`} fill={color} stroke={color}>
          {[0, 72, 144, 216, 288].map((a) => (
            <path key={a} transform={`rotate(${a})`} fillOpacity={0.45 + ring * 0.3} strokeWidth={0.6} d="M0 0C-22-12-22-40-6-46Q0-41 6-46C22-40 22-12 0 0Z" />
          ))}
        </g>
      ))}
      <circle r="5" fill="var(--champagne)" />
    </svg>
  )
}
