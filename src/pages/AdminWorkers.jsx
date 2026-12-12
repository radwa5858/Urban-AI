import { useEffect, useState } from 'react'
import { Plus, Search, Trash2 } from 'lucide-react'
import { api, getSession } from '../api/client'
import { Input } from '../components/Fields'
import Modal from '../components/Modal'
import { useLanguage } from '../context/Language'

export default function AdminWorkers() {
  const { t, lang } = useLanguage()
  const me = getSession().user
  const [staff, setStaff] = useState([])
  const [teams, setTeams] = useState([])
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('ALL')
  const [adding, setAdding] = useState(false)
  const [role, setRole] = useState('MAINTENANCE')
  const [error, setError] = useState('')

  const load = () => api('/admin/staff').then(setStaff).catch(() => {})
  useEffect(() => {
    load()
    api('/admin/teams').then(setTeams).catch(() => {})
  }, [])

  const text = search.toLowerCase()
  const visible = staff
    .filter((u) => tab === 'ALL' || u.role === tab)
    .filter((u) => `${u.fullName} ${u.username} ${u.mobile}`.toLowerCase().includes(text))
  const count = (r) => staff.filter((u) => u.role === r).length
  const roleLabel = (u) => (u.role === 'ADMIN' ? t('Admin', 'مسؤول') : `${t('Maintenance', 'الصيانة')} · ${u.teamName}`)

  async function add(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.target))
    try {
      await api('/admin/staff', { method: 'POST', body: { ...data, teamId: data.teamId ? Number(data.teamId) : undefined } })
      setAdding(false)
      setError('')
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function remove(u) {
    if (!window.confirm(t(`Remove ${u.fullName}?`, `تمسحي ${u.fullName}؟`))) return
    await api(`/admin/staff/${encodeURIComponent(u.username)}`, { method: 'DELETE' })
    load()
  }

  const tabs = [['ALL', t('All', 'الكل'), staff.length], ['ADMIN', t('Admin', 'مسؤول'), count('ADMIN')], ['MAINTENANCE', t('Maintenance', 'الصيانة'), count('MAINTENANCE')]]

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">{t('Workers', 'العاملون')}</h1>
        <button onClick={() => setAdding(true)} className="flex cursor-pointer items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white">
          <Plus size={18} /> {t('Add worker', 'إضافة عامل')}
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-60 flex-1">
          <Search size={18} className="absolute start-4 top-4 text-slate-400" />
          <input className="input ps-11" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('Search workers', 'ابحثي عن عامل')} />
        </div>
        <div className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1 text-sm font-semibold">
          {tabs.map(([id, label, n]) => (
            <button key={id} onClick={() => setTab(id)} className={`cursor-pointer rounded-lg px-4 py-2 ${tab === id ? 'bg-brand text-white' : ''}`}>
              {label} {id === 'ALL' && <span className="text-xs">{n}</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>{[t('Name', 'الاسم'), t('Username', 'اسم المستخدم'), t('Role', 'الدور'), t('Governorate', 'المحافظة'), t('Mobile', 'الموبايل'), ''].map((h, i) => <th key={i} className="p-4 text-start">{h}</th>)}</tr>
          </thead>
          <tbody>
            {visible.map((u) => (
              <tr key={u.username} className="border-t border-slate-100">
                <td className="p-4 font-semibold">{u.fullName}</td>
                <td className="p-4 text-slate-500">{u.username}</td>
                <td className="p-4"><span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold">{roleLabel(u)}</span></td>
                <td className="p-4">{t(u.governorate.nameEn, u.governorate.nameAr)}</td>
                <td className="p-4">{u.mobile}</td>
                <td className="p-4">
                  <button onClick={() => remove(u)} disabled={u.username === me.username} aria-label="Remove" className="cursor-pointer text-red-600 disabled:cursor-not-allowed disabled:opacity-30">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {adding && (
        <Modal title={t('Add worker', 'إضافة عامل')} onClose={() => setAdding(false)}>
          <form onSubmit={add} className="space-y-3">
            <Input label={t('Full name', 'الاسم')} name="fullName" required />
            <Input label={t('Username', 'اسم المستخدم')} name="username" pattern="[A-Za-z0-9._]{3,50}" required />
            <Input label={t('Email', 'الإيميل')} name="email" type="email" required />
            <Input label={t('Mobile', 'الموبايل')} name="mobile" pattern="01[0-9]{9}" required />
            <Input label={t('Password', 'كلمة السر')} name="password" type="password" minLength={8} required />
            <label className="block text-sm">
              {t('Role', 'الدور')}
              <select name="role" className="input" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="MAINTENANCE">{t('Maintenance', 'الصيانة')}</option>
                <option value="ADMIN">{t('Admin', 'مسؤول')}</option>
              </select>
            </label>
            {role === 'MAINTENANCE' && (
              <label className="block text-sm">
                {t('Team', 'الفريق')}
                <select name="teamId" className="input" required>
                  {teams.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                </select>
              </label>
            )}
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setAdding(false)} className="cursor-pointer rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold">{t('Cancel', 'إلغاء')}</button>
              <button className="cursor-pointer rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white">{t('Add', 'إضافة')}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}