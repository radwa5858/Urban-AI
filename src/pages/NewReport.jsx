import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import LocationMap from '../components/LocationMap'
import { api, getSession } from '../api/client'
import { resizePhoto } from '../resizePhoto'
import { useLanguage } from '../context/Language'

const readReports = () => JSON.parse(localStorage.getItem('reports') || '[]')
const normalize = (text = '') => text.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')

export default function NewReport() {
  const { t, lang } = useLanguage()
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [code, setCode] = useState('')
  const [governorates, setGovernorates] = useState([])
  const [form, setForm] = useState({
    photoUrl: '', position: null, address: '', landmark: '', title: '', description: '', issueType: '',
    governorate: null, district: '',
  })
  const update = (values) => setForm((old) => ({ ...old, ...values }))

  useEffect(() => {
    api('/governorates').then(setGovernorates).catch(() => {})
  }, [])

  const steps = [
    t('Photo', 'الصورة'), t('Details', 'التفاصيل'), t('AI check', 'فحص AI'),
    t('Duplicates', 'التكرار'), t('Review', 'المراجعة'), t('Done', 'تم'),
  ]
  const types = {
    ROAD_DAMAGE: t('Road damage (street potholes)', 'تلف الطرق (حفر الشوارع)'),
    WATER_LEAKAGE: t('Water leakage', 'تسرب المياه'),
    GARBAGE_ACCUMULATION: t('Garbage accumulation', 'تراكم القمامة'),
  }

  const duplicates = form.position
    ? readReports().filter((r) =>
        r.issueType === form.issueType &&
        Math.abs(r.lat - form.position.lat) < 0.001 &&
        Math.abs(r.lng - form.position.lng) < 0.001)
    : []

  async function choosePhoto(file) {
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      return setError(t('JPG, PNG or WebP, up to 5 MB', 'الصورة JPG أو PNG أو WebP وأقل من 5 ميجا'))
    }
    setError('')
    update({ photoUrl: await resizePhoto(file) })
  }

  async function pickLocation({ lat, lng }) {
    setError('')
    update({ position: { lat, lng }, address: `${lat.toFixed(5)}, ${lng.toFixed(5)}`, governorate: null, district: '' })
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1&lat=${lat}&lon=${lng}&accept-language=`
    try {
      const [shown, arabic] = await Promise.all([
        fetch(url + lang).then((res) => res.json()),
        fetch(url + 'ar').then((res) => res.json()),
      ])
      const state = normalize(arabic.address?.state)
      const governorate = governorates.find((g) => state.includes(normalize(g.nameAr)))
      update({
        address: shown.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        governorate: governorate ?? null,
        district: shown.address?.city || shown.address?.town || shown.address?.county || '',
      })
      if (!governorate) setError(t('Choose a place inside an Egyptian governorate', 'اختاري مكان جوه محافظة مصرية'))
    } catch {
      setError(t('Could not get the address name', 'معرفناش نجيب اسم العنوان'))
    }
  }

  function useMyLocation() {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => pickLocation({ lat: coords.latitude, lng: coords.longitude }),
      () => setError(t('Location access was denied. Choose on the map.', 'تم رفض الوصول للموقع. اختاري من الخريطة.')),
    )
  }

  function submit() {
    const reports = readReports()
    const last = Math.max(1000, ...reports.map((r) => Number(r.code.replace('UA-', ''))))
    const newCode = `UA-${last + 1}`
    const report = {
      id: Date.now(),
      code: newCode,
      username: getSession().user.username,
      issueType: form.issueType,
      status: 'UNDER_REVIEW',
      priority: 'LOW',
      title: form.title,
      description: form.description,
      photoUrl: form.photoUrl,
      lat: form.position.lat,
      lng: form.position.lng,
      streetOrLandmark: form.landmark || form.address,
      governorateId: form.governorate.id,
      district: form.district,
      createdAt: new Date().toISOString(),
    }
    try {
      localStorage.setItem('reports', JSON.stringify([...reports, report]))
      setCode(newCode)
      setStep(5)
    } catch {
      setError(t('Browser storage is full', 'مساحة تخزين المتصفح اتملت'))
    }
  }

  const canContinue = [form.photoUrl, form.position && form.governorate, form.issueType, true, agreed][step]
  const card = 'space-y-4 rounded-2xl border border-slate-200 bg-white p-6'
  const outline = 'cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold'
  const primary = 'cursor-pointer rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white disabled:opacity-50'

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-2xl font-extrabold">{t('New report', 'بلاغ جديد')}</h1>
      <ol className="flex flex-wrap gap-4 text-sm">
        {steps.map((label, i) => (
          <li key={label} className="flex items-center gap-2">
            <span className={`flex size-8 items-center justify-center rounded-full border-2 ${i < step ? 'border-brand bg-brand text-white' : i === step ? 'border-brand text-brand' : 'border-slate-200'}`}>
              {i < step ? '✓' : i + 1}
            </span>
            {label}
          </li>
        ))}
      </ol>

      <section className={card}>
        {step === 0 && (
          <>
            <h3 className="font-bold">{t('Add a photo of the problem', 'ضيفي صورة للمشكلة')}</h3>
            {form.photoUrl && <img src={form.photoUrl} alt="" className="max-h-80 rounded-xl" />}
            <div className="flex gap-3">
              <label className={outline}>
                {form.photoUrl ? t('Replace', 'تغيير') : t('Choose a photo', 'اختاري صورة')}
                <input type="file" accept="image/jpeg,image/png,image/webp" hidden
                  onChange={(e) => { choosePhoto(e.target.files[0]); e.target.value = '' }} />
              </label>
              {form.photoUrl && (
                <button className={outline} onClick={() => update({ photoUrl: '' })}>{t('Remove', 'مسح')}</button>
              )}
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <h3 className="font-bold">{t('Tell us about the problem', 'احكيلنا عن المشكلة')}</h3>
            <button className={outline} onClick={useMyLocation}>{t('Use my current location', 'استخدمي موقعي الحالي')}</button>
            <p className="text-sm">{t('Or click the map to place a pin', 'أو اضغطي على الخريطة')}</p>
            <LocationMap position={form.position} onPick={pickLocation} />
            {form.address && <p className="text-sm text-brand">{form.address}</p>}
            {form.governorate && (
              <p className="text-sm font-semibold">{t('Governorate', 'المحافظة')}: {t(form.governorate.nameEn, form.governorate.nameAr)}</p>
            )}
            <input className="input" placeholder={t('Landmark note (optional)', 'علامة مميزة (اختياري)')}
              value={form.landmark} onChange={(e) => update({ landmark: e.target.value })} />
            <input className="input" placeholder={t('Title (optional)', 'العنوان (اختياري)')}
              value={form.title} onChange={(e) => update({ title: e.target.value })} />
            <textarea className="input" rows={4} maxLength={500} placeholder={t('Description (optional)', 'الوصف (اختياري)')}
              value={form.description} onChange={(e) => update({ description: e.target.value })} />
            <p className="text-end text-xs text-slate-500">{form.description.length}/500</p>
          </>
        )}

        {step === 2 && (
          <>
            <h3 className="font-bold">{t('AI check (demo)', 'فحص AI (تجريبي)')}</h3>
            <img src={form.photoUrl} alt="" className="max-h-80 rounded-xl" />
            <p className="text-sm text-slate-500">{t('AI is not connected yet. Choose the category.', 'الـ AI لسه مش مربوط. اختاري النوع.')}</p>
            <select className="input" value={form.issueType} onChange={(e) => update({ issueType: e.target.value })}>
              <option value="">{t('Choose', 'اختاري')}</option>
              {Object.entries(types).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </>
        )}

        {step === 3 && (
          <>
            <h3 className="font-bold">{t('Duplicate check', 'فحص التكرار')}</h3>
            <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
              {duplicates.length === 0
                ? t('No similar reports found', 'مفيش بلاغات مشابهة')
                : `${t('Similar reports nearby', 'بلاغات مشابهة قريبة')}: ${duplicates.map((r) => r.code).join(', ')}`}
            </p>
          </>
        )}

        {step === 4 && (
          <>
            <h3 className="font-bold">{t('Review your report', 'راجعي البلاغ')}</h3>
            <img src={form.photoUrl} alt="" className="size-24 rounded-xl object-cover" />
            <button className={outline} onClick={() => setStep(0)}>{t('Edit photo', 'تعديل الصورة')}</button>
            <p className="font-semibold">{types[form.issueType]}</p>
            <p className="text-sm">{form.address}</p>
            <p className="text-sm text-slate-500">{form.description || t('No description provided', 'مفيش وصف')}</p>
            <button className={outline} onClick={() => setStep(1)}>{t('Edit details', 'تعديل التفاصيل')}</button>
            <label className="flex gap-2 text-sm">
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
              {t('I confirm this report is genuine', 'أؤكد إن البلاغ حقيقي')}
            </label>
          </>
        )}

        {step === 5 && (
          <div className="space-y-4 text-center">
            <p className="text-5xl text-emerald-600">✓</p>
            <h3 className="text-2xl font-bold">{t('Report submitted', 'تم إرسال البلاغ')}</h3>
            <p className="font-bold">{code}</p>
            <p className="text-sm text-orange-600">{t('Under review', 'قيد المراجعة')}</p>
            <Link to="/citizen" className={`inline-block ${primary}`}>{t('Back to dashboard', 'رجوع للرئيسية')}</Link>
          </div>
        )}

        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

        {step < 5 && (
          <div className="flex justify-between border-t border-slate-100 pt-4">
            <button className={outline} disabled={step === 0} onClick={() => setStep(step - 1)}>{t('Back', 'رجوع')}</button>
            <button className={primary} disabled={!canContinue} onClick={() => (step === 4 ? submit() : setStep(step + 1))}>
              {step === 4 ? t('Submit report', 'إرسال البلاغ') : t('Next', 'التالي')}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}