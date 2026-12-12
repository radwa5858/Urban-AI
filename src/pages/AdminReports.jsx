import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { api } from '../api/client'
import { useLanguage } from '../context/Language'
import { issueLabels, priorityLabels, statusColors, statusLabels, verdictLabels } from '../labels'

const categories = { garbage: 'GARBAGE_ACCUMULATION', water: 'WATER_LEAKAGE', road: 'ROAD_DAMAGE' }

export default function AdminReports() {
  const { t } = useLanguage()
  const { type } = useParams()
  const [reports, setReports] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [verdict, setVerdict] = useState('')
  const category = categories[type]

  useEffect(() => {
    api('/admin/reports').then(setReports).catch(() => {})
  }, [])

  const text = search.toLowerCase()
  const visible = reports
    .filter((r) => !category || r.issueType === category)
    .filter((r) => (!status || r.status === status) && (!priority || r.priority === priority) && (!verdict || r.aiVerdict === verdict))
    .filter((r) => `${r.code} ${r.citizenName} ${r.streetOrLandmark}`.toLowerCase().includes(text))
    .reverse()

  const options = (labels) => Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{t(...label)}</option>)
  const pill = 'rounded-full px-3 py-1 text-xs font-semibold'

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-slate-500">{t('Reports', 'البلاغات')}{category && ` / ${t(...issueLabels[category])}`}</p>
        <h1 className="text-2xl font-extrabold">{category ? t(...issueLabels[category]) : t('Reports', 'البلاغات')}</h1>
        <p className="text-sm text-slate-500">{visible.length} {t('reports in the queue', 'بلاغ في القائمة')}</p>
      </div>

      <div className="relative">
        <Search size={18} className="absolute start-4 top-4 text-slate-400" />
        <input className="input ps-11" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder={t('Search by code, citizen or location', 'ابحثي بالكود أو المواطن أو المكان')} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">{t('All statuses', 'كل الحالات')}</option>{options(statusLabels)}
        </select>
        <select className="input" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">{t('All priorities', 'كل الأولويات')}</option>{options(priorityLabels)}
        </select>
        <select className="input" value={verdict} onChange={(e) => setVerdict(e.target.value)}>
          <option value="">{t('All AI verdicts', 'كل نتائج AI')}</option>{options(verdictLabels)}
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-start text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              {['Code', 'Citizen', 'Category', 'Location', 'AI verdict', 'Priority', 'Status', 'Supporters', 'Date', ''].map((h) => (
                <th key={h} className="p-4 text-start">{h && t(h, { Code: 'الكود', Citizen: 'المواطن', Category: 'النوع', Location: 'المكان', 'AI verdict': 'نتيجة AI', Priority: 'الأولوية', Status: 'الحالة', Supporters: 'المؤيدون', Date: 'التاريخ' }[h])}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && <tr><td colSpan={10} className="p-12 text-center">{t('No reports found', 'مفيش بلاغات')}</td></tr>}
            {visible.map((r) => (
              <tr key={r.id} className="border-t border-slate-100">
                <td className="p-4 font-bold text-brand">{r.code}</td>
                <td className="p-4">{r.citizenName}</td>
                <td className="p-4">{t(...issueLabels[r.issueType])}</td>
                <td className="max-w-48 truncate p-4">{r.streetOrLandmark}</td>
                <td className="p-4"><span className={`${pill} bg-slate-100`}>{t(...verdictLabels[r.aiVerdict])}</span></td>
                <td className="p-4">{t(...priorityLabels[r.priority])}</td>
                <td className="p-4">
                  <span className={pill} style={{ color: statusColors[r.status], backgroundColor: `${statusColors[r.status]}1a` }}>
                    {t(...statusLabels[r.status])}
                  </span>
                </td>
                <td className="p-4">{r.supporters}</td>
                <td className="p-4">{new Date(r.createdAt).toLocaleDateString()}</td>
                <td className="p-4"><Link to={`/admin/reports/${r.code}`} className="font-semibold text-brand">{t('Review', 'مراجعة')} →</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}