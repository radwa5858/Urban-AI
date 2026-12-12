import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { Input, Governorate } from '../components/Fields'
import { useLanguage } from '../context/Language'

export default function Login() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [role, setRole] = useState('citizen')
  const [message, setMessage] = useState('')
  const roles = [
    ['citizen', t('Citizen', 'مواطن')],
    ['admin', t('Admin', 'مسؤول')],
    ['maintenance', t('Maintenance', 'الصيانة')],
  ]

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    const { username, password, governorateId } = Object.fromEntries(new FormData(e.target))

    try {
      const session = await api('/auth/login', {
        method: 'POST',
        body: {
          username,
          password,
          role: role.toUpperCase(),
          governorateId: governorateId ? Number(governorateId) : undefined,
        },
      })
      localStorage.setItem('session', JSON.stringify(session))
      navigate(`/${role}`)
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <>
      <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h2 className="text-2xl font-extrabold">{t('Sign in', 'تسجيل الدخول')}</h2>
        <p className="text-sm text-slate-500">
          {t('Welcome back. Choose your role to continue.', 'أهلاً بعودتك. اختار دورك للمتابعة.')}
        </p>

        <div className="my-5 grid grid-cols-3 rounded-xl bg-slate-100 p-1 text-sm font-semibold">
          {roles.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => { setRole(id); setMessage('') }}
              className={`rounded-lg py-2.5 ${role === id ? 'bg-white text-brand shadow' : 'text-slate-500'}`}
            >
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label={t('Username', 'اسم المستخدم')} name="username" required />
          <Input label={t('Password', 'كلمة السر')} name="password" type="password" required />
          {role !== 'citizen' && <Governorate />}
          <button className="btn">{t('Sign in', 'دخول')}</button>
          {message && <p role="status" className="text-center text-sm">{message}</p>}
        </form>

        {role === 'citizen' && (
          <p className="mt-5 text-center text-sm text-slate-500">
            {t('New to Urban AI?', 'جديد على Urban AI؟')}{' '}
            <Link to="/register" className="font-semibold text-brand">
              {t('Create account', 'إنشاء حساب')}
            </Link>
          </p>
        )}
      </section>
    </>
  )
}