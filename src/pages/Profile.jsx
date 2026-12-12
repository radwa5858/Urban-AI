import { useState } from 'react'
import { api, getSession } from '../api/client'
import { Input } from '../components/Fields'
import LangSwitch from '../components/LangSwitch'
import { useLanguage } from '../context/Language'

export default function Profile() {
  const { t } = useLanguage()
  const user = getSession().user
  const [message, setMessage] = useState('')
  const card = 'rounded-2xl border border-slate-200 bg-white p-6'
  const button = 'cursor-pointer rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white'

  const submit = (path, extra) => async (e) => {
    e.preventDefault()
    const form = e.target
    const body = { ...Object.fromEntries(new FormData(form)), ...extra }
    if (body.newPassword !== body.confirmPassword) return setMessage(t('Passwords do not match', 'كلمتين السر مش زي بعض'))
    try {
      const updated = await api(path, { method: 'PATCH', body })
      if (updated) localStorage.setItem('session', JSON.stringify({ ...getSession(), user: updated }))
      else form.reset()
      setMessage(t('Saved', 'تم الحفظ'))
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="text-2xl font-extrabold">{t('Profile', 'الملف الشخصي')}</h1>
      {message && <p role="status" className="text-brand">{message}</p>}

      <form onSubmit={submit('/users/me', { governorateId: user.governorate.id })} className={card}>
        <h3 className="mb-4 font-bold">{t('Personal information', 'البيانات الشخصية')}</h3>
        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <Input label={t('Full name', 'الاسم بالكامل')} name="fullName" defaultValue={user.fullName} required />
          <Input label={t('Username', 'اسم المستخدم')} value={user.username} disabled />
          <Input label={t('Email', 'البريد الإلكتروني')} name="email" type="email" defaultValue={user.email} required />
          <Input label={t('Mobile', 'الموبايل')} name="mobile" defaultValue={user.mobile} required />
          <Input label={t('Governorate', 'المحافظة')} value={t(user.governorate.nameEn, user.governorate.nameAr)} disabled />
        </div>
        <button className={button}>{t('Save changes', 'حفظ التغييرات')}</button>
      </form>

      <form onSubmit={submit('/users/me/password')} className={card}>
        <h3 className="mb-4 font-bold">{t('Change password', 'تغيير كلمة السر')}</h3>
        <div className="mb-4 grid gap-4 sm:grid-cols-3">
          <Input label={t('Current password', 'الحالية')} name="currentPassword" type="password" required />
          <Input label={t('New password', 'الجديدة')} name="newPassword" type="password" minLength={8} required />
          <Input label={t('Confirm password', 'التأكيد')} name="confirmPassword" type="password" required />
        </div>
        <button className={button}>{t('Change password', 'تغيير كلمة السر')}</button>
      </form>

      <div className={card}>
        <h3 className="mb-4 font-bold">{t('Language', 'اللغة')}</h3>
        <LangSwitch className="w-fit" />
      </div>
    </div>
  )
}