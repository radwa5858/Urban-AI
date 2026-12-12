import { useEffect, useMemo, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Circle, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { api } from '../api/client'
import { useLanguage } from '../context/Language'
import { issueLabels } from '../labels'

const colors = { GARBAGE_ACCUMULATION: '#d97706', WATER_LEAKAGE: '#2563eb', ROAD_DAMAGE: '#e11d48' }
const EPS = 100
const MIN_SAMPLES = 3

function distance(a, b) {
  const rad = (x) => (x * Math.PI) / 180
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2
  return 2 * 6371000 * Math.asin(Math.sqrt(h))
}

function cluster(points) {
  const labels = new Array(points.length).fill(null)
  const near = (i) => points.map((_, j) => j).filter((j) => distance(points[i], points[j]) <= EPS)
  let id = 0

  points.forEach((_, i) => {
    if (labels[i] !== null) return
    const neighbors = near(i)
    if (neighbors.length < MIN_SAMPLES) { labels[i] = -1; return }
    labels[i] = id
    const queue = [...neighbors]
    while (queue.length) {
      const j = queue.shift()
      if (labels[j] === -1) labels[j] = id
      if (labels[j] !== null) continue
      labels[j] = id
      const more = near(j)
      if (more.length >= MIN_SAMPLES) queue.push(...more)
    }
    id += 1
  })

  const hotspots = Array.from({ length: id }, (_, k) => points.filter((_, i) => labels[i] === k))
  return { hotspots, isolated: points.filter((_, i) => labels[i] === -1) }
}

function Flyer({ target }) {
  const map = useMap()
  useEffect(() => { if (target) map.flyTo(target, 17) }, [map, target])
  return null
}

export default function Hotspots() {
  const { t } = useLanguage()
  const [reports, setReports] = useState([])
  const [filter, setFilter] = useState('')
  const [showIsolated, setShowIsolated] = useState(true)
  const [target, setTarget] = useState(null)
  const [selected, setSelected] = useState([])

  useEffect(() => {
    api('/admin/reports').then(setReports).catch(() => {})
  }, [])

  const points = useMemo(
    () => reports.filter((r) => r.lat && r.status !== 'REJECTED' && (!filter || r.issueType === filter)),
    [reports, filter],
  )
  const { hotspots, isolated } = useMemo(() => cluster(points), [points])
  const centerOf = (group) => [group.reduce((s, r) => s + r.lat, 0) / group.length, group.reduce((s, r) => s + r.lng, 0) / group.length]
  const radiusOf = (group) => Math.max(...group.map((r) => distance({ lat: centerOf(group)[0], lng: centerOf(group)[1] }, r))) + 30
  const chip = (active) => `cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold ${active ? 'border-brand bg-brand text-white' : 'border-slate-200 bg-white'}`
  const types = Object.entries(issueLabels)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button className={chip(!filter)} onClick={() => setFilter('')}>{t('All', 'الكل')}</button>
        {types.map(([value, label]) => (
          <button key={value} className={chip(filter === value)} onClick={() => setFilter(value)}>{t(...label)}</button>
        ))}
        <label className="ms-auto flex items-center gap-2 text-sm">
          <input type="checkbox" checked={showIsolated} onChange={(e) => setShowIsolated(e.target.checked)} className="accent-brand" />
          {t('Show isolated reports', 'اعرض البلاغات المنفردة')}
        </label>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div dir="ltr" className="relative z-0 overflow-hidden rounded-2xl border border-slate-200 lg:col-span-2">
          <MapContainer center={[30.55, 31.0]} zoom={11} style={{ height: '520px', width: '100%' }}>
            <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
            <Flyer target={target} />
            {hotspots.map((group, i) => (
              <Circle key={i} center={centerOf(group)} radius={radiusOf(group)}
                pathOptions={{ color: '#0b6b6b', fillOpacity: 0.15 }}
                eventHandlers={{ click: () => setSelected(group) }} />
            ))}
            {[...hotspots.flat(), ...(showIsolated ? isolated : [])].map((r) => (
              <CircleMarker key={r.id} center={[r.lat, r.lng]} radius={7}
                pathOptions={{ color: colors[r.issueType], fillOpacity: 0.9 }}
                eventHandlers={{ click: () => setSelected([r]) }} />
            ))}
          </MapContainer>
        </div>

        <div className="space-y-3">
          <p className="rounded-2xl border border-slate-200 bg-white p-4 text-sm font-semibold">
            {hotspots.length} {t('hotspots', 'نقطة ساخنة')} · {isolated.length} {t('isolated', 'منفردة')} · eps {EPS} m · min_samples {MIN_SAMPLES}
          </p>
          {hotspots.map((group, i) => {
            const avg = Math.round(group.reduce((s, r) => s + ({ HIGH: 80, MEDIUM: 50, LOW: 25 }[r.priority]), 0) / group.length)
            return (
              <div key={i} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                <span className="flex size-8 items-center justify-center rounded-lg bg-teal-50 font-bold text-brand">{i + 1}</span>
                <div className="flex-1 text-sm">
                  <b>{group.length} {t('reports', 'بلاغ')} · {t('avg priority', 'متوسط الأولوية')} {avg}</b>
                  <p className="text-xs text-slate-500">{group[0].streetOrLandmark}</p>
                </div>
                <button className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1 text-xs" onClick={() => { setTarget(centerOf(group)); setSelected(group) }}>
                  {t('Zoom to', 'تكبير')}
                </button>
              </div>
            )
          })}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm">
            <b>{t('Reports', 'البلاغات')}</b>
            {selected.length === 0 && <p className="text-xs text-slate-500">{t('Click a hotspot or a pin to list its reports', 'اضغطي على نقطة ساخنة أو دبوس لعرض بلاغاتها')}</p>}
            {selected.map((r) => <p key={r.id} className="py-1">{r.code} · {t(...issueLabels[r.issueType])}</p>)}
          </div>
        </div>
      </div>
    </div>
  )
}