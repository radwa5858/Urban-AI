import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/client'
import { useLanguage } from '../context/Language'
import { issueLabels, statusLabels } from '../labels'

export default function AdminCitizenDetails() {
  const { username } = useParams()
  const { t } = useLanguage()
  const [citizen, setCitizen] = useState()

  useEffect(() => {
    api(`/admin/citizens/${encodeURIComponent(username)}`).then(setCitizen).catch(() => {})
  }, [username])

  if (!citizen) return <p>{t('Loading…', 'جاري التحميل…')}</p>

  const info = [
    [t('Email', 'الإيميل'), citizen.email],
    [t('Mobile', 'الموبايل'), citizen.mobile],
    [t('Governorate', 'المحافظة'), t(citizen.governorate.nameEn, citizen.governorate.nameAr)],
    [t('National ID', 'الرقم القومي'), citizen.nationalIdMasked],
    [t('Joined', 'الانضمام'), citizen.joinedAt ? new Date(citizen.joinedAt).toLocaleDateString() : '—'],
  ]
  const stats = [
    [citizen.totalReports, t('Total reports', 'كل البلاغات')],
    [citizen.resolved, t('Resolved', 'تم الحل')],
    [citizen.rejected, t('Rejected (not fake)', 'مرفوضة (غير مزيفة)')],
    [citizen.fakeReports, t('Fake reports', 'بلاغات مزيفة')],
    [`${citizen.fakeRate}%`, t('Fake rate', 'نسبة التزييف')],
  ]
  const card = 'rounded-2xl border border-slate-200 bg-white p-6'

  return (
    <div className="space-y-5">
      <nav className="text-sm text-slate-500"><Link to="/admin/citizens">{t('Citizens', 'المواطنون')}</Link> / {citizen.fullName}</nav>
      <div>
        <h1 className="text-2xl font-extrabold">{citizen.fullName}</h1>
        <p className="text-slate-500">{citizen.username}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <dl className={`${card} grid gap-4 sm:grid-cols-2`}>
          {info.map(([label, value]) => (
            <div key={label}><dt className="text-xs text-slate-500">{label}</dt><dd className="font-semibold">{value}</dd></div>
          ))}
        </dl>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {stats.map(([value, label]) => (
            <li key={label} className={card}><b className="text-2xl">{value}</b><p className="text-xs text-slate-500">{label}</p></li>
          ))}
        </ul>
      </div>

      <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <h3 className="p-6 font-bold">{t('Citizen reports', 'بلاغات المواطن')}</h3>
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              {[t('Report', 'البلاغ'), t('Category', 'النوع'), t('Date', 'التاريخ'), t('Outcome', 'النتيجة')].map((h) => <th key={h} className="px-6 py-3 text-start">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {citizen.reports.map((r) => (
              <tr key={r.id} className="border-t border-slate-100">
                <td className="px-6 py-4"><Link to={`/admin/reports/${r.code}`} className="font-bold text-brand">{r.code}</Link></td>
                <td className="px-6 py-4">{t(...issueLabels[r.issueType])}</td>
                <td className="px-6 py-4">{new Date(r.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4">{t(...statusLabels[r.status])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}