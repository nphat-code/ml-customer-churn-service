interface RiskGaugeProps {
  probability: number
  riskLevel: 'Low' | 'Medium' | 'High'
  prediction: 'Churn' | 'Retain'
}

const RISK_STYLES = {
  High: {
    stroke: '#e11d48',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    label: 'Rủi ro cao',
  },
  Medium: {
    stroke: '#d97706',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    label: 'Rủi ro trung bình',
  },
  Low: {
    stroke: '#059669',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    label: 'Rủi ro thấp',
  },
}

export function RiskGauge({ probability, riskLevel, prediction }: RiskGaugeProps) {
  const clamped = Math.max(0, Math.min(1, probability))
  const percent = (clamped * 100).toFixed(1)
  const style = RISK_STYLES[riskLevel]
  const radius = 78
  const circumference = Math.PI * radius
  const dashOffset = circumference * (1 - clamped)

  return (
    <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="relative flex w-full max-w-[220px] flex-col items-center">
        <svg viewBox="0 0 200 115" className="w-full overflow-visible">
          <path
            d="M 22 100 A 78 78 0 0 1 178 100"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M 22 100 A 78 78 0 0 1 178 100"
            fill="none"
            stroke={style.stroke}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-300 ease-out"
          />
        </svg>
        <div className="-mt-11 text-center">
          <div className="text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {percent}%
          </div>
          <div className="mt-0.5 text-xs font-medium text-slate-500">
            Nguy cơ rời bỏ dịch vụ
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <span className={`rounded-md border px-2.5 py-1 text-xs font-medium ${style.badge}`}>
          {style.label}
        </span>
        <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
          {prediction === 'Churn' ? 'Cần chăm sóc giữ chân' : 'Khách hàng ổn định'}
        </span>
      </div>
    </div>
  )
}
