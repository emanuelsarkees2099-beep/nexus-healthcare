/**
 * Cost label for a clinic. The numeric affordability score is only used to
 * filter and order results; it is a rule of thumb, so it is never displayed.
 */
type AffordabilityLabel = 'likely-free' | 'low-cost' | 'standard'

const LABEL_CONFIG: Record<AffordabilityLabel, { text: string; note: string }> = {
  'likely-free': {
    text: 'Free or sliding scale',
    note: 'Care is free or charged on a sliding scale based on income. Ask about fees when you call.',
  },
  'low-cost': {
    text: 'Low cost',
    note: 'Reduced-cost visits may be available. Ask about fees when you call.',
  },
  'standard': {
    text: 'Standard cost',
    note: 'Standard billing may apply. Ask about payment plans or financial assistance.',
  },
}

export default function AffordabilityBar({ label, compact = false }: { label: AffordabilityLabel; compact?: boolean }) {
  const cfg = LABEL_CONFIG[label]
  const color = label === 'standard' ? 'var(--text-3)' : 'var(--accent)'

  return (
    <div>
      <span
        title={compact ? cfg.note : undefined}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: '5px',
          background: 'rgba(79,142,240,0.10)', border: '1px solid rgba(79,142,240,0.22)',
          borderRadius: '100px', padding: '3px 10px',
          fontSize: compact ? '11px' : '12px', fontWeight: 600, color,
          fontFamily: 'var(--font-inter),sans-serif',
        }}
      >
        <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: color }} />
        {cfg.text}
      </span>
      {!compact && (
        <p style={{ fontSize: '13px', lineHeight: 1.6, color: 'var(--text-3)', margin: '8px 0 0', fontFamily: 'var(--font-inter),sans-serif' }}>
          {cfg.note}
        </p>
      )}
    </div>
  )
}
