import { useEffect, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { api } from '../api/client'
import { useLanguage } from '../context/Language'

export function Input({ label, type = 'text', ...props }) {
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'

  return (
    <label className="block text-sm">
      {label} {props.required && <span className="text-red-500">*</span>}
      <span className="relative block">
        <input className="input" type={isPassword && show ? 'text' : type} {...props} />
        {isPassword && (
          <button type="button" onClick={() => setShow(!show)} aria-label="Show password"
            className="absolute inset-y-0 end-3 text-slate-500">
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </span>
    </label>
  )
}

export function Governorate() {
  const { t } = useLanguage()
  const [list, setList] = useState([])

  useEffect(() => { api('/governorates').then(setList).catch(() => {}) }, [])

  return (
    <label className="block text-sm">
      {t('Governorate', 'المحافظة')}
      <select name="governorateId" className="input" required>
        <option value="">{t('Choose', 'اختاري')}</option>
        {list.map((g) => <option key={g.id} value={g.id}>{t(g.nameEn, g.nameAr)}</option>)}
      </select>
    </label>
  )
}