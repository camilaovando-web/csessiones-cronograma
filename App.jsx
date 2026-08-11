import { useState, useMemo } from 'react'
import { ACCIONES, FASES, PUBLICOS, ESTADOS, SEMANAS } from './data.js'

// ─── Constantes ───────────────────────────────────────────────────────────────
const TODAS_FASES    = Object.entries(FASES).map(([k, v]) => ({ id: k, ...v }))
const TODOS_PUBLICOS = Object.entries(PUBLICOS).map(([k, v]) => ({ id: k, ...v }))
const TODOS_ESTADOS  = Object.entries(ESTADOS).map(([k, v]) => ({ id: k, ...v }))
const TODOS_CANALES  = [...new Set(ACCIONES.flatMap(a => a.canal))].sort()
const TODOS_TIPOS    = [
  { id: 'produccion_pieza',  label: 'Producción pieza' },
  { id: 'envio_mailing',     label: 'Mailing' },
  { id: 'publicacion_rrss',  label: 'RRSS' },
  { id: 'reunion',           label: 'Reunión' },
  { id: 'contacto_directo',  label: 'Contacto directo' },
  { id: 'gestion_prensa',    label: 'Prensa' },
  { id: 'gestion_externa',   label: 'Gestión externa' },
  { id: 'logistica',         label: 'Logística' },
  { id: 'evento',            label: 'Evento' },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmtDate(s) {
  const [y, m, d] = s.split('-')
  const meses = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']
  return `${parseInt(d)} ${meses[parseInt(m)-1]}`
}

function inRange(accion, start, end) {
  return accion.fecha_inicio <= end && accion.fecha_fin >= start
}

// ─── Componentes pequeños ─────────────────────────────────────────────────────
function Badge({ bg, text, children, small }) {
  return (
    <span className={`inline-flex items-center rounded-full font-medium ${small ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-0.5'} ${bg} ${text}`}>
      {children}
    </span>
  )
}

function PublicoBadge({ pub, small }) {
  const cfg = PUBLICOS[pub] || { label: pub, bg: 'bg-gray-100', text: 'text-gray-600' }
  return <Badge bg={cfg.bg} text={cfg.text} small={small}>{cfg.label}</Badge>
}

function EstadoBadge({ estado }) {
  const cfg = ESTADOS[estado] || ESTADOS.pendiente
  return <Badge bg={cfg.bg} text={cfg.text}>{cfg.label}</Badge>
}

function FaseDot({ fase }) {
  const cfg = FASES[fase]
  if (!cfg) return null
  return (
    <span
      className="inline-block w-2 h-2 rounded-full flex-shrink-0"
      style={{ backgroundColor: cfg.dot }}
      title={cfg.label}
    />
  )
}

// ─── Modal de detalle ─────────────────────────────────────────────────────────
function Modal({ accion, onClose }) {
  if (!accion) return null
  const fase = FASES[accion.fase] || {}

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-gray-100">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <FaseDot fase={accion.fase} />
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{fase.label}</span>
              {accion.es_hito && (
                <span className="text-xs font-bold text-crtic-red bg-red-50 px-2 py-0.5 rounded-full">⚡ HITO</span>
              )}
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">✕</button>
          </div>
          <h2 className="mt-2 font-bold text-crtic-black text-base leading-snug">{accion.accion}</h2>
          <p className="mt-1 text-sm text-gray-500">
            {fmtDate(accion.fecha_inicio)} → {fmtDate(accion.fecha_fin)}
          </p>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 text-sm">
          <Row label="Objetivo"   value={accion.objetivo} />
          {accion.pieza && accion.pieza !== '—' && <Row label="Pieza" value={accion.pieza} />}
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-1">Público</span>
            <div className="flex flex-wrap gap-1">{accion.publico.map(p => <PublicoBadge key={p} pub={p} />)}</div>
          </div>
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-1">Canal</span>
            <div className="flex flex-wrap gap-1">
              {accion.canal.map(c => <Badge key={c} bg="bg-slate-100" text="text-slate-700">{c}</Badge>)}
            </div>
          </div>
          {accion.cta && accion.cta !== '—' && <Row label="CTA" value={accion.cta} />}
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-1">Responsable</span>
            <div className="flex flex-wrap gap-1">
              {accion.responsable.map(r => <Badge key={r} bg="bg-gray-100" text="text-gray-700">{r}</Badge>)}
            </div>
          </div>
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-1">Estado</span>
            <EstadoBadge estado={accion.estado} />
          </div>
          {accion.notas && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <span className="text-xs font-semibold text-amber-700 block mb-1">Nota estratégica</span>
              <p className="text-amber-800 text-xs">{accion.notas}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div>
      <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-0.5">{label}</span>
      <p className="text-crtic-gray">{value}</p>
    </div>
  )
}

// ─── Tarjeta de acción ────────────────────────────────────────────────────────
function ActionCard({ accion, compact, onClick }) {
  const fase = FASES[accion.fase] || {}

  return (
    <div
      onClick={() => onClick(accion)}
      className={`
        group relative bg-white rounded-xl border cursor-pointer transition-all duration-150
        hover:shadow-md hover:-translate-y-0.5
        ${accion.es_hito ? 'border-crtic-red shadow-sm' : 'border-gray-200'}
        ${compact ? 'p-2' : 'p-3'}
      `}
    >
      {accion.es_hito && (
        <div className="absolute -top-px left-4 right-4 h-0.5 rounded-full bg-crtic-red" />
      )}
      <div className="flex items-start gap-2">
        <FaseDot fase={accion.fase} />
        <div className="flex-1 min-w-0">
          <p className={`font-medium text-crtic-black leading-snug ${compact ? 'text-xs' : 'text-sm'} line-clamp-2`}>
            {accion.accion}
          </p>
          {!compact && (
            <p className="text-xs text-gray-400 mt-0.5">
              {fmtDate(accion.fecha_inicio)} → {fmtDate(accion.fecha_fin)}
            </p>
          )}
          <div className="flex flex-wrap gap-1 mt-1.5">
            {accion.publico.map(p => <PublicoBadge key={p} pub={p} small />)}
            {accion.es_hito && (
              <span className="text-[10px] font-bold text-crtic-red bg-red-50 px-1.5 py-0.5 rounded-full">HITO</span>
            )}
          </div>
        </div>
        <EstadoMini estado={accion.estado} />
      </div>
    </div>
  )
}

function EstadoMini({ estado }) {
  const colors = {
    pendiente:     'bg-gray-200',
    en_produccion: 'bg-blue-400',
    en_aprobacion: 'bg-yellow-400',
    aprobado:      'bg-green-400',
    publicado:     'bg-emerald-600',
    completado:    'bg-gray-600',
  }
  return (
    <div
      className={`w-2 h-2 rounded-full flex-shrink-0 mt-1 ${colors[estado] || 'bg-gray-200'}`}
      title={ESTADOS[estado]?.label || estado}
    />
  )
}

// ─── Vista: Línea de tiempo semanal ──────────────────────────────────────────
function TimelineView({ acciones, onSelect }) {
  return (
    <div className="space-y-6">
      {SEMANAS.map(sem => {
        const items = acciones.filter(a => inRange(a, sem.start, sem.end))
        const faseId = items.length > 0
          ? (items.find(a => a.fase !== 'P27')?.fase || items[0].fase)
          : sem.fase
        const faseCfg = FASES[faseId] || {}

        return (
          <div key={sem.id}>
            {/* Semana header */}
            <div className="flex items-center gap-3 mb-3">
              <div className={`rounded-full px-3 py-1 text-xs font-bold text-white ${faseCfg.color || 'bg-gray-400'}`}>
                {sem.label}
              </div>
              <span className="text-sm font-semibold text-gray-500">{sem.dates}</span>
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs text-gray-400">{items.length} acción{items.length !== 1 ? 'es' : ''}</span>
            </div>

            {items.length === 0 ? (
              <p className="text-xs text-gray-300 pl-4 italic">Sin acciones en este período</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pl-2">
                {items.map(a => (
                  <ActionCard key={a.id} accion={a} onClick={onSelect} />
                ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ─── Vista: Calendario ────────────────────────────────────────────────────────
function CalendarView({ acciones, onSelect }) {
  const [mes, setMes] = useState(7) // 7=agosto (0-indexed)
  const año = 2026
  const meses = ['agosto 2026', 'septiembre 2026', 'octubre 2026']
  const mesReal = mes + 1 // 8, 9, 10

  const diasEnMes = new Date(año, mesReal, 0).getDate()
  const primerDia = new Date(año, mesReal - 1, 1).getDay() // 0=dom
  const offset = primerDia === 0 ? 6 : primerDia - 1 // lunes primero

  const diasSemana = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

  function accionesDelDia(dia) {
    const fecha = `${año}-${String(mesReal).padStart(2,'0')}-${String(dia).padStart(2,'0')}`
    return acciones.filter(a => a.fecha_inicio <= fecha && a.fecha_fin >= fecha)
  }

  return (
    <div>
      {/* Nav meses */}
      <div className="flex items-center gap-2 mb-6">
        {meses.map((m, i) => (
          <button
            key={i}
            onClick={() => setMes(i + 7)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              mes === i + 7
                ? 'bg-crtic-black text-white'
                : 'bg-white text-gray-500 border border-gray-200 hover:border-gray-400'
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="grid grid-cols-7 border-b border-gray-100">
          {diasSemana.map(d => (
            <div key={d} className="p-2 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {Array(offset).fill(null).map((_, i) => (
            <div key={`off-${i}`} className="min-h-[80px] p-1 border-r border-b border-gray-50 bg-gray-50/30" />
          ))}
          {Array(diasEnMes).fill(null).map((_, i) => {
            const dia = i + 1
            const items = accionesDelDia(dia)
            const hitos = items.filter(a => a.es_hito)
            const esFin = dia === 8 || dia === 9 // solo oct

            return (
              <div
                key={dia}
                className={`min-h-[80px] p-1.5 border-r border-b border-gray-100 transition-colors
                  ${items.length > 0 ? 'bg-white hover:bg-gray-50' : 'bg-gray-50/20'}
                  ${mesReal === 10 && esFin ? 'ring-2 ring-inset ring-crtic-red' : ''}
                `}
              >
                <div className="flex items-start justify-between mb-1">
                  <span className={`text-xs font-bold ${
                    mesReal === 10 && esFin ? 'text-crtic-red' : items.length > 0 ? 'text-crtic-black' : 'text-gray-300'
                  }`}>
                    {dia}
                  </span>
                  {hitos.length > 0 && <span className="text-[8px] text-crtic-red font-black">⚡</span>}
                </div>
                <div className="space-y-0.5">
                  {items.slice(0, 3).map(a => {
                    const fCfg = FASES[a.fase]
                    return (
                      <div
                        key={a.id}
                        onClick={() => onSelect(a)}
                        className="rounded text-[9px] px-1 py-0.5 font-medium cursor-pointer truncate text-white leading-tight"
                        style={{ backgroundColor: fCfg?.dot || '#666' }}
                        title={a.accion}
                      >
                        {a.pieza && a.pieza !== '—' ? a.pieza : a.accion}
                      </div>
                    )
                  })}
                  {items.length > 3 && (
                    <div className="text-[9px] text-gray-400 font-medium pl-1">
                      +{items.length - 3} más
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Leyenda fases */}
      <div className="mt-4 flex flex-wrap gap-2">
        {TODAS_FASES.map(f => (
          <div key={f.id} className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: f.dot }} />
            {f.label.split(' · ')[0]}
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Vista: Kanban ────────────────────────────────────────────────────────────
function KanbanView({ acciones, onSelect }) {
  const [editId, setEditId] = useState(null)
  const [estados, setEstados] = useState({})

  function getEstado(a) { return estados[a.id] || a.estado }

  const columns = TODOS_ESTADOS.map(e => ({
    ...e,
    items: acciones.filter(a => getEstado(a) === e.id),
  }))

  function cambiarEstado(id, nuevoEstado) {
    setEstados(prev => ({ ...prev, [id]: nuevoEstado }))
  }

  return (
    <div className="overflow-x-auto pb-4">
      <div className="flex gap-3 min-w-max">
        {columns.map(col => (
          <div key={col.id} className="w-64 flex-shrink-0">
            <div className={`rounded-xl p-2 mb-2 flex items-center gap-2 ${col.bg}`}>
              <span className={`text-xs font-bold ${col.text}`}>{col.label}</span>
              <span className={`text-xs font-semibold ml-auto ${col.text} opacity-70`}>{col.items.length}</span>
            </div>
            <div className="space-y-2">
              {col.items.map(a => (
                <div key={a.id} className="group">
                  <div
                    onClick={() => onSelect(a)}
                    className="bg-white rounded-xl border border-gray-200 p-2.5 cursor-pointer hover:shadow-sm hover:border-gray-300 transition-all"
                  >
                    <div className="flex items-start gap-1.5">
                      <FaseDot fase={a.fase} />
                      <p className="text-xs font-medium text-crtic-black line-clamp-2 flex-1">{a.accion}</p>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {a.publico.map(p => <PublicoBadge key={p} pub={p} small />)}
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1">
                      {fmtDate(a.fecha_inicio)}
                    </p>
                  </div>
                  {/* Cambio de estado rápido */}
                  <div className="hidden group-hover:flex gap-1 mt-1 px-1">
                    {TODOS_ESTADOS.map(e => (
                      <button
                        key={e.id}
                        onClick={() => cambiarEstado(a.id, e.id)}
                        className={`w-3 h-3 rounded-full border-2 transition-all
                          ${getEstado(a) === e.id ? 'border-crtic-red scale-125' : 'border-gray-300 hover:border-gray-500'}
                          ${e.bg.replace('bg-', 'bg-')}`}
                        title={e.label}
                      />
                    ))}
                  </div>
                </div>
              ))}
              {col.items.length === 0 && (
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center">
                  <p className="text-xs text-gray-300">Vacío</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-gray-400 italic">
        Pasa el cursor sobre una tarjeta para cambiar su estado rápidamente (los cambios son locales mientras navegas).
      </p>
    </div>
  )
}

// ─── Vista: Inventario de piezas ──────────────────────────────────────────────
function InventarioView({ acciones, onSelect }) {
  const piezas = acciones.filter(a => a.pieza && a.pieza !== '—')

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-crtic-black text-white">
            {['Pieza','Público','Fase','Canal','Fecha límite','Fecha publicación / envío','Responsable','Estado'].map(h => (
              <th key={h} className="text-left text-xs font-semibold px-3 py-2.5 whitespace-nowrap first:rounded-l-xl last:rounded-r-xl">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {piezas.map((a, i) => (
            <tr
              key={a.id}
              onClick={() => onSelect(a)}
              className={`cursor-pointer hover:bg-red-50 transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
            >
              <td className="px-3 py-2.5">
                <div className="flex items-start gap-1.5">
                  {a.es_hito && <span className="text-crtic-red text-xs">⚡</span>}
                  <span className="font-medium text-crtic-black text-xs leading-snug">{a.pieza}</span>
                </div>
              </td>
              <td className="px-3 py-2.5">
                <div className="flex flex-wrap gap-0.5">
                  {a.publico.map(p => <PublicoBadge key={p} pub={p} small />)}
                </div>
              </td>
              <td className="px-3 py-2.5">
                <div className="flex items-center gap-1">
                  <FaseDot fase={a.fase} />
                  <span className="text-xs text-gray-500">{a.fase}</span>
                </div>
              </td>
              <td className="px-3 py-2.5">
                <span className="text-xs text-gray-500">{a.canal.slice(0,2).join(', ')}{a.canal.length > 2 ? '…' : ''}</span>
              </td>
              <td className="px-3 py-2.5 whitespace-nowrap">
                <span className="text-xs font-semibold text-crtic-black">{fmtDate(a.fecha_fin)}</span>
              </td>
              <td className="px-3 py-2.5 whitespace-nowrap">
                <span className="text-xs text-gray-500">{fmtDate(a.fecha_inicio)}</span>
              </td>
              <td className="px-3 py-2.5">
                <span className="text-xs text-gray-500">{a.responsable.join(', ')}</span>
              </td>
              <td className="px-3 py-2.5">
                <EstadoBadge estado={a.estado} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ─── Sidebar de filtros ───────────────────────────────────────────────────────
function Sidebar({ filtros, onChange }) {
  function toggle(campo, valor) {
    const actual = filtros[campo]
    const nuevo = actual.includes(valor)
      ? actual.filter(v => v !== valor)
      : [...actual, valor]
    onChange({ ...filtros, [campo]: nuevo })
  }

  return (
    <aside className="w-56 flex-shrink-0 space-y-5">
      {/* Solo hitos */}
      <div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={filtros.soloHitos}
            onChange={e => onChange({ ...filtros, soloHitos: e.target.checked })}
            className="rounded border-gray-300 text-crtic-red focus:ring-crtic-red"
          />
          <span className="text-sm font-semibold text-crtic-black">Solo hitos ⚡</span>
        </label>
      </div>

      <FilterGroup label="Fase" items={TODAS_FASES} campo="fases" filtros={filtros} toggle={toggle}
        renderItem={f => (
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: f.dot }} />
            <span className="text-xs">{f.id} · {f.label.split(' · ')[1] || ''}</span>
          </div>
        )}
      />

      <FilterGroup label="Público" items={TODOS_PUBLICOS} campo="publicos" filtros={filtros} toggle={toggle}
        renderItem={p => (
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.dot }} />
            <span className="text-xs">{p.label}</span>
          </div>
        )}
      />

      <FilterGroup label="Estado" items={TODOS_ESTADOS} campo="estados" filtros={filtros} toggle={toggle}
        renderItem={e => <span className="text-xs">{e.label}</span>}
      />

      <FilterGroup
        label="Tipo"
        items={TODOS_TIPOS}
        campo="tipos"
        filtros={filtros}
        toggle={toggle}
        renderItem={t => <span className="text-xs">{t.label}</span>}
      />

      {/* Reset */}
      <button
        onClick={() => onChange(FILTROS_INICIAL)}
        className="w-full text-xs text-gray-400 hover:text-crtic-red transition-colors py-1"
      >
        Limpiar filtros
      </button>
    </aside>
  )
}

function FilterGroup({ label, items, campo, filtros, toggle, renderItem }) {
  const activos = filtros[campo] || []
  return (
    <div>
      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">{label}</p>
      <div className="space-y-1">
        {items.map(item => (
          <label key={item.id} className="flex items-center gap-2 cursor-pointer group">
            <input
              type="checkbox"
              checked={activos.includes(item.id)}
              onChange={() => toggle(campo, item.id)}
              className="rounded border-gray-200 text-crtic-red focus:ring-crtic-red focus:ring-1"
            />
            {renderItem(item)}
          </label>
        ))}
      </div>
    </div>
  )
}

// ─── Filtros iniciales ────────────────────────────────────────────────────────
const FILTROS_INICIAL = {
  fases:     [],
  publicos:  [],
  estados:   [],
  tipos:     [],
  soloHitos: false,
  busqueda:  '',
}

// ─── Estadísticas rápidas ─────────────────────────────────────────────────────
function Stats({ acciones }) {
  const hitos    = acciones.filter(a => a.es_hito).length
  const pendiente = acciones.filter(a => a.estado === 'pendiente').length
  const total    = acciones.length
  const diasHasta = Math.ceil((new Date('2026-10-08') - new Date()) / 86400000)

  const data = [
    { label: 'Acciones totales',  value: total,     color: 'text-crtic-black' },
    { label: 'Hitos clave',       value: hitos,     color: 'text-crtic-red'   },
    { label: 'Pendientes',        value: pendiente, color: 'text-amber-600'   },
    { label: 'Días para el evento', value: Math.max(0, diasHasta), color: 'text-blue-700' },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      {data.map(d => (
        <div key={d.label} className="bg-white rounded-xl border border-gray-100 p-4">
          <p className={`text-2xl font-black ${d.color}`}>{d.value}</p>
          <p className="text-xs text-gray-400 mt-0.5">{d.label}</p>
        </div>
      ))}
    </div>
  )
}

// ─── App principal ────────────────────────────────────────────────────────────
export default function App() {
  const [vista,    setVista]  = useState('timeline')
  const [filtros,  setFiltros] = useState(FILTROS_INICIAL)
  const [selected, setSelected] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const accionesFiltradas = useMemo(() => {
    let items = [...ACCIONES]
    if (filtros.soloHitos)         items = items.filter(a => a.es_hito)
    if (filtros.fases.length)      items = items.filter(a => filtros.fases.includes(a.fase))
    if (filtros.publicos.length)   items = items.filter(a => a.publico.some(p => filtros.publicos.includes(p)))
    if (filtros.estados.length)    items = items.filter(a => filtros.estados.includes(a.estado))
    if (filtros.tipos.length)      items = items.filter(a => filtros.tipos.includes(a.tipo))
    if (filtros.busqueda) {
      const q = filtros.busqueda.toLowerCase()
      items = items.filter(a =>
        a.accion.toLowerCase().includes(q) ||
        a.pieza.toLowerCase().includes(q) ||
        a.objetivo.toLowerCase().includes(q)
      )
    }
    return items
  }, [filtros])

  const vistas = [
    { id: 'timeline',   label: '↕ Línea de tiempo' },
    { id: 'calendar',   label: '📅 Calendario'     },
    { id: 'kanban',     label: '⬜ Kanban'          },
    { id: 'inventario', label: '📋 Inventario'     },
  ]

  const filtrosActivos = Object.values(filtros).some(v =>
    Array.isArray(v) ? v.length > 0 : !!v
  )

  return (
    <div className="min-h-screen bg-crtic-light">
      {/* Header */}
      <header className="bg-crtic-black text-white sticky top-0 z-40 shadow-lg">
        <div className="max-w-screen-2xl mx-auto px-4 py-3 flex items-center gap-4">
          {/* Logo */}
          <div className="flex-shrink-0">
            <div className="flex items-baseline gap-2">
              <span className="text-xs font-bold text-crtic-red tracking-[0.2em] uppercase">CRTIC</span>
              <span className="text-white font-black text-lg tracking-tight">C-Sessiones</span>
            </div>
            <p className="text-gray-400 text-[10px] -mt-0.5 hidden sm:block">Cronograma estratégico · 8–9 oct 2026</p>
          </div>

          <div className="flex-1" />

          {/* Búsqueda */}
          <input
            type="search"
            placeholder="Buscar acción o pieza…"
            value={filtros.busqueda}
            onChange={e => setFiltros(f => ({ ...f, busqueda: e.target.value }))}
            className="hidden sm:block bg-white/10 border border-white/20 rounded-full px-3 py-1.5 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-crtic-red w-48"
          />

          {/* Vista toggle */}
          <div className="flex bg-white/10 rounded-full p-0.5 gap-0.5">
            {vistas.map(v => (
              <button
                key={v.id}
                onClick={() => setVista(v.id)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                  vista === v.id
                    ? 'bg-crtic-red text-white shadow'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>

          {/* Sidebar toggle */}
          <button
            onClick={() => setSidebarOpen(o => !o)}
            className={`p-2 rounded-full transition-colors ${sidebarOpen ? 'bg-white/20' : 'bg-transparent hover:bg-white/10'}`}
            title="Filtros"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h18M6 12h12M9 20h6" />
            </svg>
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="max-w-screen-2xl mx-auto px-4 py-6 flex gap-6">
        {/* Sidebar */}
        {sidebarOpen && (
          <div className="hidden lg:block">
            <div className="bg-white rounded-2xl border border-gray-100 p-4 sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto scrollbar-thin">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-crtic-black">Filtros</h3>
                {filtrosActivos && (
                  <span className="w-2 h-2 rounded-full bg-crtic-red animate-pulse" />
                )}
              </div>
              <Sidebar filtros={filtros} onChange={setFiltros} />
            </div>
          </div>
        )}

        {/* Main */}
        <div className="flex-1 min-w-0">
          <Stats acciones={accionesFiltradas} />

          {/* Filtros activos */}
          {filtrosActivos && (
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              <span className="text-xs text-gray-400">Filtros activos:</span>
              {filtros.fases.map(f => (
                <Chip key={f} label={`${f}`} onRemove={() => setFiltros(prev => ({ ...prev, fases: prev.fases.filter(x => x !== f) }))} />
              ))}
              {filtros.publicos.map(p => (
                <Chip key={p} label={PUBLICOS[p]?.label || p} onRemove={() => setFiltros(prev => ({ ...prev, publicos: prev.publicos.filter(x => x !== p) }))} />
              ))}
              {filtros.estados.map(e => (
                <Chip key={e} label={ESTADOS[e]?.label || e} onRemove={() => setFiltros(prev => ({ ...prev, estados: prev.estados.filter(x => x !== e) }))} />
              ))}
              {filtros.soloHitos && (
                <Chip label="Solo hitos" onRemove={() => setFiltros(prev => ({ ...prev, soloHitos: false }))} />
              )}
              <button onClick={() => setFiltros(FILTROS_INICIAL)} className="text-xs text-crtic-red hover:underline">
                Limpiar todo
              </button>
            </div>
          )}

          {/* Vista activa */}
          {vista === 'timeline'   && <TimelineView   acciones={accionesFiltradas} onSelect={setSelected} />}
          {vista === 'calendar'   && <CalendarView   acciones={accionesFiltradas} onSelect={setSelected} />}
          {vista === 'kanban'     && <KanbanView     acciones={accionesFiltradas} onSelect={setSelected} />}
          {vista === 'inventario' && <InventarioView acciones={accionesFiltradas} onSelect={setSelected} />}
        </div>
      </div>

      {/* Modal detalle */}
      {selected && <Modal accion={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

function Chip({ label, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1 bg-crtic-black text-white text-xs px-2.5 py-1 rounded-full">
      {label}
      <button onClick={onRemove} className="hover:text-red-300 transition-colors">✕</button>
    </span>
  )
}
