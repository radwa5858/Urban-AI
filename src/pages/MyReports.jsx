import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { useLanguage } from '../context/Language'
import { issueLabels, statusColors, statusLabels } from '../labels'

export default function MyReports() {
  const { t } = useLanguage()
  const [reports, setReports] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [issueType, setIssueType] = useState('')

  useEffect(() => {
    api('/reports/mine').then(setReports).catch(() => {})
  }, [])

  const text = search.toLowerCase()
  const visible = reports
    .filter((r) => (!status || r.status === status) && (!issueType || r.issueType === issueType))
    .filter((r) => `${r.code} ${r.streetOrLandmark} ${r.district}`.toLowerCase().includes(text))
    .reverse()

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">{t('My reports', 'بلاغاتي')}</h1>

      <div className="grid gap-3 sm:grid-cols-3">
        <input className="input" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder={t('Search by code or place', 'ابحثي بالكود أو المكان')} />
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">{t('All statuses', 'كل الحالات')}</option>
          {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{t(...label)}</option>)}
        </select>
        <select className="input" value={issueType} onChange={(e) => setIssueType(e.target.value)}>
          <option value="">{t('All categories', 'كل الأنواع')}</option>
          {Object.entries(issueLabels).map(([value, label]) => <option key={value} value={value}>{t(...label)}</option>)}
        </select>
      </div>

      {visible.length === 0 && (
        <p className="rounded-2xl border border-slate-200 bg-white p-16 text-center">{t('No reports found', 'مفيش بلاغات')}</p>
      )}

      {visible.map((r) => (
        <Link key={r.id} to={r.code} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          {r.photoUrl && <img src={r.photoUrl} alt="" className="size-16 rounded-lg object-cover" />}
          <div className="flex-1">
            <b className="text-brand">{r.code}</b>
            <p className="font-semibold">{t(...issueLabels[r.issueType])}</p>
            <p className="line-clamp-1 text-xs text-slate-500">{r.streetOrLandmark}</p>
          </div>
          <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ color: statusColors[r.status], backgroundColor: `${statusColors[r.status]}1a` }}>
            {t(...statusLabels[r.status])}
          </span>
        </Link>
      ))}
    </div>
  )
}