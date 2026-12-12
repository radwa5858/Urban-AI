import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import { api } from '../api/client'
import { useLanguage } from '../context/Language'
import { issueLabels } from '../labels'

export default function AdminResolved() {
  const { t } = useLanguage()
  const [reports, setReports] = useState([])

  useEffect(() => {
    api('/admin/resolved').then(setReports).catch(() => {})
  }, [])

  const headers = [t('Code', 'الكود'), t('Category', 'النوع'), t('Location', 'المكان'), t('Team', 'الفريق'), t('Resolved on', 'تاريخ الحل'), t('Rating', 'التقييم')]

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">{t('Reports after resolve', 'بلاغات بعد الحل')}</h1>
        <p className="text-sm text-slate-500">{t('Resolved reports are archived here as read-only records.', 'البلاغات المحلولة بتتحفظ هنا للعرض فقط.')}</p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>{headers.map((h) => <th key={h} className="p-4 text-start">{h}</th>)}</tr>
          </thead>
          <tbody>
            {reports.length === 0 && <tr><td colSpan={6} className="p-12 text-center">{t('No resolved reports yet', 'مفيش بلاغات محلولة لسه')}</td></tr>}
            {reports.map((r) => (
              <tr key={r.id} className="border-t border-slate-100">
                <td className="p-4"><Link to={`/admin/reports/${r.code}`} className="font-bold text-brand">{r.code}</Link></td>
                <td className="p-4">{t(...issueLabels[r.issueType])}</td>
                <td className="max-w-48 truncate p-4">{r.streetOrLandmark}</td>
                <td className="p-4">{r.teamName}</td>
                <td className="p-4">{r.resolvedAt ? new Date(r.resolvedAt).toLocaleDateString() : '—'}</td>
                <td className="p-4">
                  <span className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} size={14} className={n <= (r.stars ?? 0) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} />
                    ))}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}