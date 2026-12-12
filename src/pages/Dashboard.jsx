import { useEffect, useState } from 'react'
import { ClipboardList, Wrench, Clock, CircleCheck, Star, Inbox } from 'lucide-react'
import { api, getSession } from '../api/client'
import ReportCard from '../components/ReportCard'
import { useLanguage } from '../context/Language'

export default function Dashboard() {
  const { t } = useLanguage()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const user = getSession().user

  useEffect(() => {
    api('/dashboard/maintenance').then(setData).catch((e) => setError(e.message))
  }, [])

  if (error) return <p role="alert" className="text-red-600">{error}</p>
  if (!data) return <p>{t('Loading…', 'جاري التحميل…')}</p>

  const stats = [
    [ClipboardList, 'bg-blue-50 text-blue-600', data.newTasks, t('New', 'جديدة')],
    [Wrench, 'bg-purple-50 text-purple-600', data.inProgress, t('In progress', 'قيد التنفيذ')],
    [Clock, 'bg-cyan-50 text-cyan-700', data.awaitingVerification, t('Awaiting verification', 'في انتظار المراجعة')],
    [CircleCheck, 'bg-emerald-50 text-emerald-600', data.completed, t('Completed', 'مكتملة')],
    [Star, 'bg-orange-50 text-orange-600', data.myRating ?? '—', t('My rating', 'تقييمي')],
  ]

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-linear-to-r from-navy to-brand p-6 text-white">
        <p className="text-sm text-slate-300">{t('Your team', 'فريقك')}</p>
        <h1 className="text-2xl font-extrabold">{data.teamName}</h1>
        <p className="text-sm text-slate-300">{t('Hello', 'أهلاً')}, {user.fullName.split(' ')[0]}</p>
      </section>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map(([Icon, color, value, label]) => (
          <li key={label} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className={`rounded-xl p-3 ${color}`}><Icon size={22} /></span>
            <div>
              <b className="text-2xl">{value}</b>
              <p className="text-xs text-slate-500">{label}</p>
            </div>
          </li>
        ))}
      </ul>

      <h2 className="font-bold">{t("Today's tasks", 'مهام النهارده')}</h2>

      {data.todayTasks.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white p-16">
          <span className="rounded-xl bg-teal-50 p-3 text-brand"><Inbox /></span>
          <p className="font-semibold">{t('No tasks here', 'مفيش مهام هنا')}</p>
        </div>
      )}

      <div className="space-y-3">
        {data.todayTasks.map((task) => <ReportCard key={task.id} report={task} to={`/maintenance/tasks/${task.code}`} />)}
      </div>
    </div>
  )
}