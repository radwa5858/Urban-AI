import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, Wrench, ClipboardCheck, CircleCheck, ArrowRight, FilePlus, TrendingUp } from 'lucide-react'
import { api, getSession } from '../api/client'
import { useLanguage } from '../context/Language'
import { issueLabels, statusColors, statusLabels } from '../labels'

export default function CitizenDashboard() {
  const { t } = useLanguage()
  const [data, setData] = useState(null)
  const user = getSession().user

  useEffect(() => {
    api('/dashboard/citizen').then(setData).catch(() => {})
  }, [])

  if (!data) return <p>{t('Loading…', 'جاري التحميل…')}</p>

  const stats = [
    [FileText, 'bg-teal-50 text-brand', data.total, t('My reports', 'بلاغاتي')],
    [Wrench, 'bg-purple-50 text-purple-600', data.inProgress, t('In progress', 'قيد التنفيذ')],
    [ClipboardCheck, 'bg-orange-50 text-orange-600', data.awaitingConfirmation, t('Awaiting my confirmation', 'في انتظار تأكيدي')],
    [CircleCheck, 'bg-emerald-50 text-emerald-600', data.resolved, t('Resolved', 'تم الحل')],
  ]

  let start = 0
  const slices = Object.entries(data.byStatus).map(([status, value]) => {
    const from = (start / data.total) * 360
    start += value
    return `${statusColors[status]} ${from}deg ${(start / data.total) * 360}deg`
  })
  const donut = data.total ? `conic-gradient(${slices.join(', ')})` : '#e2e8f0'

  const month = [
    [FilePlus, data.governorate.newReports, t('New reports', 'بلاغات جديدة')],
    [Wrench, data.governorate.beingFixed, t('Being fixed', 'قيد الإصلاح')],
    [TrendingUp, `${data.governorate.resolutionRate}%`, t('Resolution rate', 'نسبة الحل')],
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">{t('Hello', 'أهلاً')}, {user.fullName.split(' ')[0]}</h1>
          <p className="text-sm text-slate-500">{t('Here is what is happening with your reports.', 'ده آخر ما حصل في بلاغاتك.')}</p>
        </div>
        <Link to="new" className="rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white">
          {t('Report an issue', 'بلّغ عن مشكلة')}
        </Link>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

      {data.pendingConfirmation && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-5">
          <div>
            <b>{t('Action needed', 'مطلوب إجراء')}</b>
            <p className="text-sm text-slate-600">
              {data.pendingConfirmation.code} · {t('A repair is ready for your confirmation.', 'فيه إصلاح مستني تأكيدك.')}
            </p>
          </div>
          <Link to={`reports/${data.pendingConfirmation.code}`} className="flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white">
            {t('Review now', 'راجعي دلوقتي')} <ArrowRight size={16} />
          </Link>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <div className="flex justify-between">
            <h3 className="font-bold">{t('Recent reports', 'آخر البلاغات')}</h3>
            <Link to="reports" className="text-sm font-semibold text-brand">{t('View all', 'عرض الكل')}</Link>
          </div>
          {data.recentReports.length === 0 && <p className="py-8 text-center text-slate-500">{t('No reports yet', 'لسه مفيش بلاغات')}</p>}
          {data.recentReports.map((r) => (
            <Link key={r.id} to={`reports/${r.code}`} className="flex items-center justify-between gap-3 border-b border-slate-100 py-3 last:border-0">
              <div>
                <p className="font-semibold">{t(...issueLabels[r.issueType])}</p>
                <p className="text-xs text-slate-500">{r.code} · {new Date(r.createdAt).toLocaleDateString()}</p>
              </div>
              <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ color: statusColors[r.status], backgroundColor: `${statusColors[r.status]}1a` }}>
                {t(...statusLabels[r.status])}
              </span>
            </Link>
          ))}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="mb-4 font-bold">{t('Reports by status', 'البلاغات حسب الحالة')}</h3>
          <div className="mx-auto flex size-40 items-center justify-center rounded-full" style={{ background: donut }}>
            <span className="flex size-28 items-center justify-center rounded-full bg-white text-2xl font-bold">{data.total}</span>
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            {Object.entries(data.byStatus).map(([status, value]) => (
              <li key={status} className="flex items-center gap-2">
                <span className="size-2.5 rounded-full" style={{ backgroundColor: statusColors[status] }} />
                <span className="flex-1">{t(...statusLabels[status])}</span>
                <b>{value}</b>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="mb-4 font-bold">{t('Your governorate this month', 'محافظتك الشهر ده')}: {t(user.governorate.nameEn, user.governorate.nameAr)}</h3>
        <ul className="grid gap-4 sm:grid-cols-3">
          {month.map(([Icon, value, label]) => (
            <li key={label} className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
              <Icon size={20} className="text-brand" />
              <div>
                <b className="text-xl">{value}</b>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}