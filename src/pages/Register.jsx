import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { Input, Governorate } from '../components/Fields'
import { useLanguage } from '../context/Language'

export default function Register() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.target))
    if (data.password !== data.confirmPassword) {
      return setError(t('Passwords do not match', 'كلمتين السر مش زي بعض'))
    }
    try {
      await api('/auth/register', {
        method: 'POST',
        body: { ...data, governorateId: Number(data.governorateId) },
      })
      navigate('/')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h2 className="text-2xl font-extrabold">{t('Create account', 'إنشاء حساب')}</h2>
      <p className="mb-5 text-sm text-slate-500">
        {t('Create a citizen account to start reporting.', 'اعمل حساب مواطن وابدأ بلّغ.')}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label={t('Full name', 'الاسم بالكامل')} name="fullName" required />
        <Input label={t('National ID', 'الرقم القومي')} name="nationalId" pattern="[0-9]{14}" required />
        <Input label={t('Email', 'البريد الإلكتروني')} name="email" type="email" required />
        <Input label={t('Mobile', 'الموبايل')} name="mobile" pattern="01[0-9]{9}" placeholder="01XXXXXXXXX" required />
        <Governorate />
        <Input label={t('Username', 'اسم المستخدم')} name="username" pattern="[A-Za-z0-9._]{3,50}" required />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label={t('Password', 'كلمة السر')} name="password" type="password" minLength={8} required />
          <Input label={t('Confirm password', 'تأكيد كلمة السر')} name="confirmPassword" type="password" required />
        </div>
        <label className="flex gap-3 text-sm">
          <input type="checkbox" required className="accent-brand" />
          {t('I agree to the terms of use and privacy policy', 'أوافق على شروط الاستخدام وسياسة الخصوصية')}
        </label>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button className="btn">{t('Create account', 'إنشاء الحساب')}</button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        {t('Already have an account?', 'عندك حساب؟')}{' '}
        <Link to="/" className="font-semibold text-brand">{t('Sign in', 'دخول')}</Link>
      </p>
    </section>
  )
}