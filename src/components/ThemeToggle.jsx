import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  return (
    <button
      onClick={() => setDark(!dark)}
      aria-label={dark ? 'Light mode' : 'Dark mode'}
      className="cursor-pointer rounded-xl border border-slate-200 bg-white p-2"
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  )
}