import { useLanguage } from '../context/Language'

export default function LangSwitch({ className = '' }) {
  const { lang, setLang } = useLanguage()

  return (
    <div dir="ltr" className={`flex gap-1 rounded-xl border border-slate-200 bg-white p-1 text-sm ${className}`}>
      {[['en', 'EN'], ['ar', 'عربي']].map(([code, label]) => (
        <button key={code} onClick={() => setLang(code)}
          className={`cursor-pointer rounded-lg px-3 py-1 ${lang === code ? 'bg-brand text-white' : ''}`}>
          {label}
        </button>
      ))}
    </div>
  )
}
