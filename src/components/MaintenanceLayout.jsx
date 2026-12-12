import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LayoutGrid, ListChecks, Bell, CircleUser, LogOut, MapPin, Building2 } from 'lucide-react'
import { api, getSession } from '../api/client'
import { useLanguage } from '../context/Language'
import LangSwitch from './LangSwitch'

export default function MaintenanceLayout() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(null)
  const [items, setItems] = useState([])
  const user = getSession()?.user
  const allowed = user?.role === 'MAINTENANCE'

  useEffect(() => {
    if (allowed) api('/notifications').then(setItems).catch(() => {})
  }, [allowed])

  useEffect(() => setMenu(null), [pathname])

  if (!allowed) return <Navigate to="/" replace />

  const links = [
    ['/maintenance', LayoutGrid, t('Dashboard', 'الرئيسية')],
    ['/maintenance/tasks', ListChecks, t('My tasks', 'مهامي')],
    ['/maintenance/notifications', Bell, t('Notifications', 'الإشعارات')],
    ['/maintenance/profile', CircleUser, t('Profile', 'الملف الشخصي')],
  ]
  const title = [...links].reverse().find(([to]) => pathname.startsWith(to))?.[2]
  const unread = items.filter((n) => !n.read).length
  const initials = user.fullName.split(' ').map((word) => word[0]).join('').slice(0, 2)
  const badge = 'rounded-full bg-red-600 px-1.5 text-xs text-white'
  const dropdown = 'absolute end-0 top-12 z-10 w-72 rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-xl'
  const toggle = (name) => setMenu(menu === name ? null : name)

  async function readAll() {
    await api('/notifications/read-all', { method: 'PATCH' })
    setItems(items.map((n) => ({ ...n, read: true })))
  }

  function logout() {
    localStorage.removeItem('session')
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-slate-50 text-navy md:flex">
      <aside className="flex flex-col bg-navy p-3 text-slate-300 md:sticky md:top-0 md:h-screen md:w-64">
        <div className="flex items-center gap-3 p-2 text-lg font-extrabold text-white">
          <span className="rounded-xl bg-brand p-2"><Building2 size={20} /></span> Urban AI
        </div>
        <nav className="mt-4 flex flex-1 flex-col gap-1">
          {links.map(([to, Icon, label]) => (
            <NavLink key={to} to={to} end={to === '/maintenance'}
              className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold ${isActive ? 'bg-brand text-white' : 'hover:bg-white/5'}`}>
              <Icon size={18} /> {label}
              {Icon === Bell && unread > 0 && <span className={`ms-auto ${badge}`}>{unread}</span>}
            </NavLink>
          ))}
        </nav>
        <p className="border-t border-white/10 p-3 text-sm font-semibold text-white">{user.fullName}</p>
        <button onClick={logout} className="flex cursor-pointer items-center gap-3 px-4 py-2 text-sm">
          <LogOut size={18} /> {t('Log out', 'تسجيل الخروج')}
        </button>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-6 py-3">
          <h2 className="me-auto text-lg font-bold">{title}</h2>
          <span className="flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-2 text-xs font-semibold text-brand">
            <MapPin size={14} /> {t(user.governorate.nameEn, user.governorate.nameAr)}
          </span>
          <LangSwitch />

          <div className="relative">
            <button onClick={() => toggle('bell')} aria-label="Notifications" className="relative cursor-pointer p-2">
              <Bell size={20} />
              {unread > 0 && <span className={`absolute end-0 top-0 ${badge}`}>{unread}</span>}
            </button>
            {menu === 'bell' && (
              <div className={dropdown}>
                <div className="flex justify-between font-bold">
                  {t('Notifications', 'الإشعارات')}
                  <button onClick={readAll} className="cursor-pointer text-xs text-brand">{t('Mark all as read', 'تحديد الكل كمقروء')}</button>
                </div>
                {items.length === 0 && <p className="py-4 text-center text-slate-500">{t('No notifications', 'مفيش إشعارات')}</p>}
                {items.slice(0, 3).map((n) => <p key={n.id} className="border-b border-slate-100 py-3">{n.message}</p>)}
                <Link to="/maintenance/notifications" onClick={() => setMenu(null)} className="mt-3 block text-center font-semibold text-brand">
                  {t('View all', 'عرض الكل')}
                </Link>
              </div>
            )}
          </div>

          <div className="relative">
            <button onClick={() => toggle('user')} className="size-10 cursor-pointer rounded-full bg-brand font-bold text-white">{initials}</button>
            {menu === 'user' && (
              <div className={dropdown}>
                <p className="font-bold">{user.fullName}</p>
                <p className="mb-3 text-slate-500">@{user.username}</p>
                <Link to="/maintenance/profile" onClick={() => setMenu(null)} className="flex gap-2 py-2">
                  <CircleUser size={18} /> {t('Profile', 'الملف الشخصي')}
                </Link>
                <button onClick={logout} className="flex cursor-pointer gap-2 py-2 text-red-600">
                  <LogOut size={18} /> {t('Log out', 'تسجيل الخروج')}
                </button>
              </div>
            )}
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-6"><Outlet context={{ items, readAll }} /></main>
      </div>
    </div>
  )
}