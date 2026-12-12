import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, ScaleControl, useMap, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { api } from '../api/client'
import { useLanguage } from '../context/Language'

function MapController({ view, onPick }) {
  const map = useMap()
  useMapEvents({ click: (e) => onPick(e.latlng) })

  useEffect(() => {
    if (view) map.flyTo(view.center, view.zoom)
  }, [map, view])

  return null
}

export default function LocationMap({ position, onPick }) {
  const { t, lang } = useLanguage()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [governorates, setGovernorates] = useState([])
  const [view, setView] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    api('/governorates').then(setGovernorates).catch(() => {})
  }, [])

  async function findPlaces(text) {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&countrycodes=eg&limit=5&accept-language=${lang}&q=${encodeURIComponent(text)}`,
    )
    if (!res.ok) throw new Error()
    return res.json()
  }

  function selectPoint(lat, lng) {
    setView({ center: [lat, lng], zoom: 16 })
    setResults([])
    onPick({ lat, lng })
  }

  async function search() {
    const text = query.trim()
    if (!text) return
    setMessage('')

    const coords = text.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/)
    if (coords) return selectPoint(Number(coords[1]), Number(coords[2]))

    try {
      const places = await findPlaces(text)
      setResults(places)
      if (places.length === 0) setMessage(t('No results', 'مفيش نتائج'))
    } catch {
      setMessage(t('Search failed', 'البحث فشل'))
    }
  }

  async function goToGovernorate(name) {
    if (!name) return
    setMessage('')
    try {
      const [place] = await findPlaces(`${name} Governorate`)
      if (place) setView({ center: [Number(place.lat), Number(place.lon)], zoom: 10 })
      else setMessage(t('No results', 'مفيش نتائج'))
    } catch {
      setMessage(t('Search failed', 'البحث فشل'))
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          className="input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && search()}
          placeholder={t('Search a place or lat, lng', 'ابحثي عن مكان أو إحداثيات')}
        />
        <button type="button" onClick={search} className="mt-1 cursor-pointer rounded-xl bg-brand px-5 text-white">
          {t('Search', 'بحث')}
        </button>
      </div>

      {results.length > 0 && (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 text-sm">
          {results.map((place) => (
            <li key={place.place_id}>
              <button
                type="button"
                onClick={() => selectPoint(Number(place.lat), Number(place.lon))}
                className="w-full cursor-pointer p-3 text-start hover:bg-teal-50"
              >
                {place.display_name}
              </button>
            </li>
          ))}
        </ul>
      )}

      <select className="input" defaultValue="" onChange={(e) => goToGovernorate(e.target.value)}>
        <option value="">{t('Go to governorate', 'روحي لمحافظة')}</option>
        {governorates.map((g) => (
          <option key={g.id} value={g.nameEn}>{t(g.nameEn, g.nameAr)}</option>
        ))}
      </select>

      {message && <p className="text-sm text-red-600">{message}</p>}

      <div dir="ltr" className="relative z-0 overflow-hidden rounded-2xl border border-slate-200">
        <MapContainer center={[26.8, 30.8]} zoom={6} style={{ height: '450px', width: '100%' }}>
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />
          <ScaleControl />
          <MapController view={view} onPick={onPick} />
          {position && (
            <CircleMarker center={position} radius={10} pathOptions={{ color: '#dc2626', fillOpacity: 0.8 }}>
              <Popup>{position.lat.toFixed(5)}, {position.lng.toFixed(5)}</Popup>
            </CircleMarker>
          )}
        </MapContainer>
      </div>

      {position && (
        <p className="text-sm font-semibold">
          {t('Coordinates', 'الإحداثيات')}: <span dir="ltr">{position.lat.toFixed(5)}, {position.lng.toFixed(5)}</span>
        </p>
      )}
    </div>
  )
}