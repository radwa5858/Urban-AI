import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { useLanguage } from '../context/Language'
import { issueLabels, priorityLabels, statusColors, statusLabels } from '../labels'

const priorityColors = { HIGH: '#dc2626', MEDIUM: '#d97706', LOW: '#059669' }

export default function ReportCard({ report, to }) {
  const { t } = useLanguage()
  const status = statusColors[report.status]
  const priority = priorityColors[report.priority]
  const address = report.streetOrLandmark?.replace(/[,\s]+$/, '')

  return (
    <Link to={to} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      {report.photoUrl ? (
        <img src={report.photoUrl} alt="" className="size-16 shrink-0 rounded-lg object-cover" />
      ) : (
        <div className="size-16 shrink-0 rounded-lg bg-slate-200" />
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <b className="text-brand">{report.code}</b>
          <span className="rounded-full px-2 py-0.5 text-xs font-semibold" style={{ color: priority, backgroundColor: `${priority}1a` }}>
            {t(...priorityLabels[report.priority])}
          </span>
        </div>
        <p className="font-semibold">{t(...issueLabels[report.issueType])}</p>
        <p className="flex items-center gap-1 truncate text-xs text-slate-500">
          <MapPin size={12} className="shrink-0" /> {address}
        </p>
      </div>

      <span className="shrink-0 rounded-full px-3 py-1 text-xs font-semibold" style={{ color: status, backgroundColor: `${status}1a` }}>
        ● {t(...statusLabels[report.status])}
      </span>
    </Link>
  )
}