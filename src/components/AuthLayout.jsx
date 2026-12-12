import { Outlet } from 'react-router-dom'
import { Building2, Trash2, Droplets, Construction, Sparkles } from 'lucide-react'
import LangSwitch from './LangSwitch'
import { useLanguage } from '../context/Language'
import ThemeToggle from './ThemeToggle'

export default function AuthLayout() {
  const { t } = useLanguage()
  const issues = [
    [Trash2, 'text-amber-400', t('Garbage accumulation', 'تراكم القمامة')],
    [Droplets, 'text-blue-400', t('Water leakage', 'تسرب المياه')],
    [Construction, 'text-rose-400', t('Road damage (street potholes)', 'تلف الطرق (حفر الشوارع)')],
  ]

  return (
    <div className="min-h-screen bg-slate-50 text-navy lg:grid lg:grid-cols-2">
      <aside className="sticky top-0 hidden h-screen flex-col justify-between bg-navy p-14 text-white lg:flex">
        <div className="flex items-center gap-3 text-lg font-extrabold">
          <span className="rounded-xl bg-brand p-2"><Building2 size={20} /></span>
          Urban AI
        </div>
        <div>
          <h1 className="max-w-md text-5xl font-extrabold leading-tight">
            {t('A better city starts with you.', 'المدينة الأفضل تبدأ بيك.')}
          </h1>
          <p className="mt-5 max-w-lg text-lg text-slate-300">
            {t('Report garbage, water leaks and road damage in minutes, and follow every fix until it is done.',
              'بلّغ عن القمامة وتسرب المياه وتلف الطرق في دقايق، وتابع الإصلاح لحد ما يخلص.')}
          </p>
          <ul className="mt-6 flex flex-wrap gap-3">
            {issues.map(([Icon, color, label]) => (
              <li key={label} className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold">
                <Icon size={16} className={color} /> {label}
              </li>
            ))}
          </ul>
        </div>
        <p className="flex items-center gap-2 text-sm text-slate-400">
          <Sparkles size={16} />
          {t('AI-assisted reporting for municipal services across Egypt', 'بلاغات مدعومة بالذكاء الاصطناعي للخدمات المحلية في مصر')}
        </p>
      </aside>

      <main className="flex flex-col items-center justify-center px-4 py-20">
        <div className="absolute right-4 top-5 flex gap-2">
          <ThemeToggle />
          <LangSwitch />
        </div>
        <div className="w-full max-w-md"><Outlet /></div>
      </main>
    </div>
  )
}
