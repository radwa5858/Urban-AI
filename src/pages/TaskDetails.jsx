import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/client'
import { useLanguage } from '../context/Language'

export default function TaskDetails() {
  const { code } = useParams()
  const { t } = useLanguage()
  const [report, setReport] = useState()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api(`/reports/${code}`)
      .then(setReport)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [code])

  if (loading) return <p>{t('Loading…', 'جاري التحميل…')}</p>
  if (!report) return <p>{t('Report not found', 'البلاغ غير موجود')}</p>

  const rows = [
    [t('Status', 'الحالة'), report.status],
    [t('Priority', 'الأولوية'), report.priority],
    [t('District', 'المنطقة'), report.district],
    [t('Address', 'العنوان'), report.streetOrLandmark],
    [t('Description', 'الوصف'), report.description],
  ]

  return (
    <div className="max-w-3xl space-y-4">
      <Link to="/maintenance/tasks" className="text-brand">
        {t('Back to tasks', 'رجوع للمهام')}
      </Link>
      <h1 className="text-2xl font-extrabold">{report.code}</h1>
      {report.photoUrl && <img src={report.photoUrl} alt="" className="w-full rounded-2xl" />}
      <dl className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-slate-500">{label}</dt>
            <dd className="font-semibold">{value || '—'}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}