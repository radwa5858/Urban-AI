import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutGrid, ListChecks, FilePlus, FileText, Bell, CircleUser, LogOut, Building2, MapPin,
  ClipboardList, ChevronDown, FileCheck, Flame, Users, UserCog, UsersRound,
} from 'lucide-react'
import { api, getSession } from '../api/client'
import { useLanguage } from '../context/Language'
import LangSwitch from './LangSwitch'
import ThemeToggle from './ThemeToggle'
import { reportLink } from '../notifications'

export default function AppLayout({ role }) {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(null)
  const [items, setItems] = useState([])
  const [reportsOpen, setReportsOpen] = useState(pathname.startsWith('/admin/reports'))
  const user = getSession()?.user
  const allowed = user?.role === role

  useEffect(() => {
    if (allowed) api('/notifications').then(setItems).catch(() => {})
  }, [allowed])

  useEffect(() => setMenu(null), [pathname])

  if (!allowed) return <Navigate to="/" replace />

  const base = { CITIZEN: '/citizen', MAINTENANCE: '/maintenance', ADMIN: '/admin' }[role]
  const roleLabel = { CITIZEN: t('Citizen', 'مواطن'), MAINTENANCE: t('Maintenance', 'الصيانة'), ADMIN: t('Admin', 'مسؤول') }[role]
  const common = [
    { to: `${base}/notifications`, icon: Bell, label: t('Notifications', 'الإشعارات') },
    { to: `${base}/profile`, icon: CircleUser, label: t('Profile', 'الملف الشخصي') },
  ]
  const dashboard = { to: base, icon: LayoutGrid, label: t('Dashboard', 'الرئيسية') }

  const nav = {
    CITIZEN: [
      dashboard,
      { to: `${base}/new`, icon: FilePlus, label: t('New report', 'بلاغ جديد') },
      { to: `${base}/reports`, icon: FileText, label: t('My reports', 'بلاغاتي') },
      ...common,
    ],
    MAINTENANCE: [dashboard, { to: `${base}/tasks`, icon: ListChecks, label: t('My tasks', 'مهامي') }, ...common],
    ADMIN: [
      dashboard,
      {
        icon: ClipboardList,
        label: t('Reports', 'البلاغات'),
        children: [
          { to: '/admin/reports', label: t('All reports', 'كل البلاغات'), title: t('Reports', 'البلاغات') },
          { to: '/admin/reports/category/garbage', label: t('Garbage accumulation', 'تراكم القمامة') },
          { to: '/admin/reports/category/water', label: t('Water leakage', 'تسرب المياه') },
          { to: '/admin/reports/category/road', label: t('Road damage', 'تلف الطرق') },
        ],
      },
      { to: '/admin/resolved', icon: FileCheck, label: t('Reports after resolve', 'بلاغات بعد الحل') },
      { to: '/admin/hotspots', icon: Flame, label: t('Hotspot map', 'خريطة النقاط الساخنة') },
      { to: '/admin/citizens', icon: Users, label: t('Citizens', 'المواطنون') },
      { to: '/admin/workers', icon: UserCog, label: t('Workers', 'العاملون') },
      { to: '/admin/teams', icon: UsersRound, label: t('Teams', 'الفرق') },
      ...common,
    ],
  }[role]

  const flat = nav.flatMap((item) => item.children ?? [item]).filter((item) => item.to && pathname.startsWith(item.to))
  const current = flat.sort((a, b) => b.to.length - a.to.length)[0]
  const title = current?.title ?? current?.label

  const unread = items.filter((n) => !n.read).length
  const initials = user.fullName.split(' ').map((word) => word[0]).join('').slice(0, 2).toUpperCase()
  const avatar = 'flex size-10 items-center justify-center rounded-full bg-brand font-bold text-white'
  const badge = 'rounded-full bg-red-600 px-1.5 text-xs text-white'
  const dropdown = 'absolute end-0 top-12 z-[1000] w-72 rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-xl'
  const link = 'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold'
  const toggle = (name) => setMenu(menu === name ? null : name)

  async function readAll() {
    await api('/notifications/read-all', { method: 'PATCH' })
    setItems(items.map((n) => ({ ...n, read: true })))
  }

    async function openNotification(n) {
    if (!n.read) {
      await api(`/notifications/${n.id}/read`, { method: 'PATCH' })
      setItems((old) => old.map((x) => (x.id === n.id ? { ...x, read: true } : x)))
    }
    const link = reportLink(n, role)
    setMenu(null)
    if (link) navigate(link)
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

        <nav className="mt-4 flex flex-1 flex-col gap-1 overflow-y-auto">
          {nav.map((item) =>
            item.children ? (
              <div key={item.label}>
                <button onClick={() => setReportsOpen(!reportsOpen)} className={`${link} w-full cursor-pointer hover:bg-white/5`}>
                  <item.icon size={18} /> {item.label}
                  <ChevronDown size={16} className={`ms-auto transition ${reportsOpen ? 'rotate-180' : ''}`} />
                </button>
                {reportsOpen && (
                  <div className="ms-6 border-s border-white/10 ps-2">
                    {item.children.map((child) => (
                      <NavLink key={child.to} to={child.to} end
                        className={({ isActive }) => `${link} ${isActive ? 'bg-white/10 text-white' : 'hover:bg-white/5'}`}>
                        {child.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <NavLink key={item.to} to={item.to} end={item.to === base}
                className={({ isActive }) => `${link} ${isActive ? 'bg-brand text-white' : 'hover:bg-white/5'}`}>
                <item.icon size={18} /> {item.label}
                {item.icon === Bell && unread > 0 && <span className={`ms-auto ${badge}`}>{unread}</span>}
              </NavLink>
            ),
          )}
        </nav>

        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <span className={avatar}>{initials}</span>
          <div>
            <p className="text-sm font-semibold text-white">{user.fullName}</p>
            <p className="text-xs">{roleLabel}</p>
          </div>
        </div>
        <button onClick={logout} className="flex cursor-pointer items-center gap-3 px-4 py-3 text-sm">
          <LogOut size={18} /> {t('Log out', 'تسجيل الخروج')}
        </button>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-6 py-3">
          <h2 className="me-auto text-lg font-bold">{title}</h2>
          {role !== 'CITIZEN' && (
            <span className="flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-2 text-xs font-semibold text-brand">
              <MapPin size={14} /> {t(user.governorate.nameEn, user.governorate.nameAr)}
            </span>
          )}
          <ThemeToggle />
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
                {items.slice(0, 3).map((n) => (
                  <button key={n.id} onClick={() => openNotification(n)}
                    className={`block w-full cursor-pointer border-b border-slate-100 py-3 text-start ${n.read ? '' : 'font-semibold'}`}>
                    {n.message}
                  </button>
                ))}
                <Link to={`${base}/notifications`} className="mt-3 block text-center font-semibold text-brand">{t('View all', 'عرض الكل')}</Link>
              </div>
            )}
          </div>

          <div className="relative">
            <button onClick={() => toggle('user')} className={`cursor-pointer ${avatar}`}>{initials}</button>
            {menu === 'user' && (
              <div className={dropdown}>
                <p className="font-bold">{user.fullName}</p>
                <p className="mb-3 text-slate-500">@{user.username}</p>
                <Link to={`${base}/profile`} className="flex gap-2 py-2"><CircleUser size={18} /> {t('Profile', 'الملف الشخصي')}</Link>
                <button onClick={logout} className="flex cursor-pointer gap-2 py-2 text-red-600"><LogOut size={18} /> {t('Log out', 'تسجيل الخروج')}</button>
              </div>
            )}
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-6">
          <Outlet context={{ items, readAll, openNotification }} />
        </main>
      </div>
    </div>
  )
}