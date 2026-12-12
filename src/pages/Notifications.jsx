import { useOutletContext } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { useLanguage } from '../context/Language'

export default function Notifications() {
  const { t } = useLanguage()
  const { items, readAll, openNotification } = useOutletContext()

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex justify-between">
        <h1 className="text-2xl font-extrabold">{t('Notifications', 'الإشعارات')}</h1>
        <button onClick={readAll} className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm">
          {t('Mark all as read', 'تحديد الكل كمقروء')}
        </button>
      </div>
      <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
        {items.length === 0 && <li className="p-12 text-center">{t('No notifications', 'مفيش إشعارات')}</li>}
        {items.map((n) => (
          <li key={n.id}>
            <button onClick={() => openNotification(n)} className="flex w-full cursor-pointer items-center gap-4 p-4 text-start hover:bg-slate-50">
              <span className="rounded-xl bg-brand p-2 text-white"><Bell size={18} /></span>
              <div className="flex-1">
                <p className={`text-sm ${n.read ? '' : 'font-semibold'}`}>{n.message}</p>
                <small className="text-slate-500">{new Date(n.createdAt).toLocaleString()}</small>
              </div>
              {!n.read && <span className="size-2 rounded-full bg-brand" />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}