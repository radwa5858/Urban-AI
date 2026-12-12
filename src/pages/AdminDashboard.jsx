import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, Clock, Wrench, FileCheck, CircleCheck, ShieldAlert, Star } from 'lucide-react'
import { api } from '../api/client'
import { useLanguage } from '../context/Language'
import { issueLabels, priorityLabels, statusColors, statusLabels } from '../labels'

const issueColors = { GARBAGE_ACCUMULATION: '#d97706', WATER_LEAKAGE: '#2563eb', ROAD_DAMAGE: '#e11d48' }

function LineChart({ points }) {
  const width = 640
  const height = 220
  const pad = 30
  const max = Math.max(1, ...points.map((p) => p.count))
  const x = (i) => pad + (i * (width - pad * 2)) / (points.length - 1)
  const y = (value) => height - pad - (value / max) * (height - pad * 2)
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.count)}`).join(' ')
  const area = `${line} L${x(points.length - 1)},${height - pad} L${x(0)},${height - pad} Z`

  return (
    <svg viewBox={`0 0 ${width} ${height + 10}`} className="w-full" role="img">
      <defs>
        <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b6b6b" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#0b6b6b" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={pad} x2={width - pad} y1={pad + (i * (height - pad * 2)) / 3} y2={pad + (i * (height - pad * 2)) / 3} stroke="#e2e8f0" />
      ))}
      <path d={area} fill="url(#area)" />
      <path d={line} fill="none" stroke="#0b6b6b" strokeWidth="3" />
      {points.map((p, i) => (
        <g key={p.label}>
          <circle cx={x(i)} cy={y(p.count)} r="6" fill="white" stroke="#0b6b6b" strokeWidth="3" />
          <text x={x(i)} y={height + 5} textAnchor="middle" fontSize="13" fill="#64748b">{p.label}</text>
        </g>
      ))}
    </svg>
  )
}

export default function AdminDashboard() {
  const { t } = useLanguage()
  const [data, setData] = useState(null)

  useEffect(() => {
    api('/dashboard/admin').then(setData).catch(() => {})
  }, [])

  if (!data) return <p>{t('Loading…', 'جاري التحميل…')}</p>

  const stats = [
    [ClipboardList, 'bg-teal-50 text-brand', data.openReports, t('Open reports', 'بلاغات مفتوحة')],
    [Clock, 'bg-orange-50 text-orange-600', data.underReview, t('Under review', 'قيد المراجعة')],
    [Wrench, 'bg-purple-50 text-purple-600', data.inProgress, t('In progress', 'قيد التنفيذ')],
    [FileCheck, 'bg-cyan-50 text-cyan-700', data.pendingVerification, t('Pending verification', 'في انتظار التحقق')],
    [CircleCheck, 'bg-emerald-50 text-emerald-600', data.resolved, t('Resolved', 'تم الحل')],
    [ShieldAlert, 'bg-red-50 text-red-600', data.fakeOrFlagged, t('Fake or flagged', 'مزيف أو مُبلّغ عنه')],
  ]

  const categories = Object.entries(data.byCategory)
  const total = categories.reduce((sum, [, value]) => sum + value, 0)
  let start = 0
  const slices = categories.map(([type, value]) => {
    const from = (start / total) * 360
    start += value
    return `${issueColors[type]} ${from}deg ${(start / total) * 360}deg`
  })
  const donut = total ? `conic-gradient(${slices.join(', ')})` : '#e2e8f0'
  const max = Math.max(1, ...Object.values(data.byStatus))
  const card = 'rounded-2xl border border-slate-200 bg-white p-6'

  return (
    <div className="space-y-6">
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {stats.map(([Icon, color, value, label]) => (
          <li key={label} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5">
            <span className={`rounded-xl p-3 ${color}`}><Icon size={22} /></span>
            <div>
              <b className="text-2xl">{value}</b>
              <p className="text-xs text-slate-500">{label}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className={`${card} lg:col-span-2`}>
          <h3 className="mb-4 font-bold">{t('Reports over time (last 7 days)', 'البلاغات عبر الوقت (آخر 7 أيام)')}</h3>
          <LineChart points={data.last7Days} />
        </section>

        <section className={card}>
          <h3 className="mb-4 font-bold">{t('Reports by category', 'البلاغات حسب النوع')}</h3>
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex size-32 items-center justify-center rounded-full" style={{ background: donut }}>
              <span className="flex size-20 items-center justify-center rounded-full bg-white text-xl font-bold">{total}</span>
            </div>
            <ul className="space-y-2 text-sm">
              {categories.map(([type, value]) => (
                <li key={type} className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: issueColors[type] }} />
                  <span className="w-36">{t(...issueLabels[type])}</span>
                  <b>{value}</b>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={card}>
          <h3 className="mb-4 font-bold">{t('Reports by status', 'البلاغات حسب الحالة')}</h3>
          <ul className="space-y-3">
            {Object.entries(statusLabels).map(([status, label]) => {
              const value = data.byStatus[status] || 0
              return (
                <li key={status} className="text-sm">
                  <div className="flex justify-between"><span>{t(...label)}</span><b>{value}</b></div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div className="h-2 rounded-full" style={{ width: `${(value / max) * 100}%`, backgroundColor: statusColors[status] }} />
                  </div>
                </li>
              )
            })}
          </ul>
        </section>

        <section className={card}>
          <h3 className="mb-4 font-bold">{t('Top 5 priority queue', 'أعلى 5 أولويات')}</h3>
          {data.topPriority.length === 0 && <p className="py-8 text-center text-slate-500">{t('No reports yet', 'لسه مفيش بلاغات')}</p>}
          {data.topPriority.map((r) => (
            <Link key={r.id} to={`/admin/reports/${r.code}`} className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0">
              <span className="w-12 rounded-lg bg-slate-100 py-2 text-center text-sm font-bold">{r.priorityScore}</span>
              <div className="flex-1">
                <p className="text-sm font-semibold">{r.code} · {t(...issueLabels[r.issueType])}</p>
                <p className="line-clamp-1 text-xs text-slate-500">{r.streetOrLandmark}</p>
              </div>
              <span className="text-xs font-semibold">{t(...priorityLabels[r.priority])}</span>
            </Link>
          ))}
        </section>
      </div>

      <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <h3 className="p-6 font-bold">{t('Team performance', 'أداء الفرق')}</h3>
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              {[t('Team', 'الفريق'), t('Category', 'النوع'), t('Active tasks', 'مهام نشطة'), t('Completed', 'مكتملة'), t('Rating', 'التقييم')].map((h) => (
                <th key={h} className="px-6 py-3 text-start">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.teamPerformance.map((team) => (
              <tr key={team.id} className="border-t border-slate-100">
                <td className="px-6 py-4 font-semibold">{team.name}</td>
                <td className="px-6 py-4">{t(...issueLabels[team.issueType])}</td>
                <td className="px-6 py-4">{team.activeTasks}</td>
                <td className="px-6 py-4">{team.completed}</td>
                <td className="px-6 py-4">
                  {team.rating === null ? '—' : (
                    <span className="flex items-center gap-1">
                      <Star size={14} className="fill-amber-400 text-amber-400" />
                      <b>{team.rating.toFixed(1)}</b>
                      <span className="text-xs text-slate-500">({team.ratingsCount})</span>
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}