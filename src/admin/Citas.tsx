import { useState, type ReactNode } from 'react'
import { Plus, ScanQrCode } from 'lucide-react'
import { useDatos } from '../datos/almacen'
import { ahora, cambiarEstado, crearCita, enlaceWhatsApp, ESTADOS, fechaLarga, guardarNotas, horaCorta, reprogramar, TRANSICIONES, validarDueno, validarMascota } from '../datos/agenda'
import { datosComprobante } from '../datos/comprobante'
import type { Cita, EstadoCita } from '../datos/tipos'
import { Campo, Vacio, Ventana } from '../componentes/base'
import { CamposDueno, CamposMascota, DUENO, MASCOTA } from '../componentes/CamposCita'
import { BotonComprobante } from '../componentes/Comprobante'
import { SelectorHorario } from '../componentes/SelectorHorario'
import { Escaner } from './Escaner'
import { Cabecera, confirmar, Estado, intentar } from './comunes'

const ACCION: Record<EstadoCita, string> = { pendiente: '', confirmada: 'Aprobar', rechazada: 'Rechazar', cancelada: 'Cancelar cita', completada: 'Marcar completada' }

export function ListaCitas({ citas, vacio }: { citas: Cita[]; vacio?: ReactNode }) {
  const { clientes, mascotas } = useDatos()
  const [abierta, setAbierta] = useState('')
  return (
    <>
      {!citas.length ? vacio : <ul className="divide-y divide-linea/12 rounded-3xl bg-papel px-5 shadow-[0_1px_3px_rgba(34,53,45,.08)]">
        {citas.map((c) => (
          <li key={c.id}><button type="button" onClick={() => setAbierta(c.id)} className="grid w-full gap-x-6 gap-y-1 py-4 text-left hover:text-titulo sm:grid-cols-[13rem_1fr_auto] sm:items-center">
            <span className="font-semibold text-titulo">{fechaLarga(c.fecha)}<span className="block text-sm font-normal">{horaCorta(c.hora)}</span></span>
            <span><strong className="text-titulo">{mascotas.find((m) => m.id === c.mascotaId)?.nombre ?? 'Mascota eliminada'}</strong> · {c.servicio}<span className="block text-sm">{clientes.find((x) => x.id === c.clienteId)?.nombre ?? 'Cliente eliminado'}</span></span>
            <span><Estado e={c.estado} /></span>
          </button></li>
        ))}
      </ul>}
      <Ventana abierta={!!abierta} cerrar={() => setAbierta('')} titulo="Detalle de la cita" ancho="max-w-3xl"><DetalleCita id={abierta} /></Ventana>
    </>
  )
}

function DetalleCita({ id }: { id: string }) {
  const { citas, clientes, mascotas, ajustes } = useDatos()
  const c = citas.find((x) => x.id === id)
  const [mover, setMover] = useState(false)
  const [nuevo, setNuevo] = useState({ fecha: '', hora: '' })
  const [notas, setNotas] = useState(c?.notas ?? '')
  if (!c) return <p>Esta cita ya no existe.</p>
  const cl = clientes.find((x) => x.id === c.clienteId), m = mascotas.find((x) => x.id === c.mascotaId)
  const cambiar = async (e: EstadoCita) => {
    if ((e === 'rechazada' || e === 'cancelada') && !(await confirmar({ titulo: `¿${ACCION[e]}?`, texto: 'El horario quedará libre y no podrás reabrir esta cita.', accion: `Sí, ${ACCION[e].toLowerCase()}` }))) return
    void intentar(() => cambiarEstado(c.id, e), `Cita ${ESTADOS[e].toLowerCase()}`)
  }
  const avisoTexto: Partial<Record<EstadoCita, string>> = { confirmada: 'Tu cita está confirmada', rechazada: 'No podemos atender tu solicitud en ese horario', cancelada: 'Tu cita fue cancelada' }
  return (
    <>
      <div className="flex flex-wrap items-center gap-3"><Estado e={c.estado} /><span className="font-semibold text-titulo">{fechaLarga(c.fecha)}, {horaCorta(c.hora)}</span><span className="text-sm">Ref. {c.codigo}</span></div>
      <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {[['Servicio', `${c.servicio} (${c.duracion} min)`], ['Cliente', cl && [cl.nombre, cl.telefono, cl.correo].filter(Boolean).join(' · ')], ['Mascota', m && [m.nombre, m.especie, m.raza, m.edad, m.peso].filter(Boolean).join(' · ')], ['Sobre la mascota', m?.notas], ['Observaciones', c.observaciones]].filter(([, v]) => v).map(([t, v]) => <div key={t}><dt className="text-sm">{t}</dt><dd className="font-semibold break-words text-titulo">{v}</dd></div>)}
      </dl>
      <div className="mt-6 flex flex-wrap gap-2.5">
        {TRANSICIONES[c.estado].map((e) => <button key={e} type="button" onClick={() => cambiar(e)} className={`boton b-chico ${e === 'confirmada' || e === 'completada' ? 'b-verde' : 'b-linea'}`}>{ACCION[e]}</button>)}
        {TRANSICIONES[c.estado].length > 0 && <button type="button" className="boton b-linea b-chico" aria-expanded={mover} onClick={() => { setMover(!mover); setNuevo({ fecha: '', hora: '' }) }}>Reprogramar</button>}
        {cl && m && (c.estado === 'confirmada' || c.estado === 'completada') && <BotonComprobante key={c.estado + c.fecha + c.hora} v={datosComprobante(c, cl, m, ajustes.zona)} className="b-linea b-chico" />}
        {cl && avisoTexto[c.estado] && <a className="boton b-coral b-chico" target="_blank" rel="noreferrer" href={enlaceWhatsApp(cl.telefono, `Hola, ${cl.nombre}. ${avisoTexto[c.estado]}: ${c.servicio} para ${m?.nombre ?? 'tu mascota'}, ${fechaLarga(c.fecha).toLowerCase()} a las ${horaCorta(c.hora)} ${ajustes.nombre}`)}>Avisar por WhatsApp</a>}
      </div>
      {mover && <div className="mt-6 rounded-3xl bg-suave/50 p-5"><SelectorHorario servicioId={c.servicioId} {...nuevo} excluir={c.id} cambiar={(fecha, hora) => setNuevo({ fecha, hora })} /><button type="button" disabled={!nuevo.hora} className="boton b-verde b-chico mt-5" onClick={async () => { if (await intentar(() => reprogramar(c.id, nuevo.fecha, nuevo.hora), 'Cita reprogramada')) setMover(false) }}>Guardar nuevo horario</button></div>}
      <Campo etiqueta="Notas internas" className="mt-7"><textarea className="campo" maxLength={1000} value={notas} onChange={(e) => setNotas(e.target.value)} /></Campo>
      <button type="button" disabled={notas === c.notas} className="boton b-linea b-chico mt-3" onClick={() => intentar(() => guardarNotas(c.id, notas), 'Notas guardadas')}>Guardar notas</button>
      <h3 className="mt-7 font-bold">Historial</h3>
      <ul className="mt-2 space-y-1.5 text-sm">{c.historial.map((h, i) => <li key={i}><time dateTime={h.fecha}>{new Date(h.fecha).toLocaleString('es', { dateStyle: 'medium', timeStyle: 'short' })}</time>: {h.texto}</li>)}</ul>
    </>
  )
}

export function Citas() {
  const { citas, clientes, mascotas } = useDatos()
  const [filtro, setFiltro] = useState<EstadoCita | ''>('')
  const [q, setQ] = useState('')
  const [crear, setCrear] = useState(false)
  const [escanear, setEscanear] = useState(false)
  const [leida, setLeida] = useState('')
  const t = q.trim().toLowerCase()
  const lista = citas.filter((c) => (!filtro || c.estado === filtro) && (!t || [c.codigo, c.servicio, clientes.find((x) => x.id === c.clienteId)?.nombre, mascotas.find((x) => x.id === c.mascotaId)?.nombre].some((v) => v?.toLowerCase().includes(t)))).sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora))
  return (
    <>
      <Cabecera titulo="Citas"><button type="button" className="boton b-linea" onClick={() => setEscanear(true)}><ScanQrCode size={18} /> Escanear QR</button><button type="button" className="boton b-coral" onClick={() => setCrear(true)}><Plus size={18} /> Nueva cita</button></Cabecera>
      <div className="mb-5 flex flex-wrap gap-2">{(['', ...Object.keys(ESTADOS)] as (EstadoCita | '')[]).map((e) => <button key={e} type="button" className="filtro" aria-pressed={filtro === e} onClick={() => setFiltro(e)}>{e ? ESTADOS[e] : 'Todas'}</button>)}</div>
      <input className="campo mb-5 max-w-md" type="search" placeholder="Buscar" aria-label="Buscar por cliente, mascota, servicio o referencia" value={q} onChange={(e) => setQ(e.target.value)} />
      <ListaCitas citas={lista} vacio={<Vacio titulo={citas.length ? 'Ninguna cita coincide' : 'Aún no hay citas'}>{citas.length ? 'Prueba con otro filtro.' : 'Las solicitudes hechas desde el sitio aparecerán aquí.'}</Vacio>} />
      <Ventana abierta={escanear} cerrar={() => setEscanear(false)} titulo="Escanear comprobante" ancho="max-w-md"><Escaner citas={citas} alLeer={(c) => { setEscanear(false); setLeida(c.id) }} /></Ventana>
      <Ventana abierta={!!leida} cerrar={() => setLeida('')} titulo="Detalle de la cita" ancho="max-w-3xl"><DetalleCita id={leida} /></Ventana>
      <Ventana abierta={crear} cerrar={() => setCrear(false)} titulo="Nueva cita" ancho="max-w-3xl"><NuevaCita cerrar={() => setCrear(false)} /></Ventana>
    </>
  )
}

function NuevaCita({ cerrar }: { cerrar: () => void }) {
  const { servicios, clientes, mascotas } = useDatos()
  const [servicioId, setS] = useState(''), [dueno, setD] = useState(DUENO), [mascota, setM] = useState(MASCOTA), [cuando, setC] = useState({ fecha: '', hora: '' }), [obs, setO] = useState('')
  const [ed, setEd] = useState<Record<string, string>>({}), [em, setEm] = useState<Record<string, string>>({})
  const [clienteId, setClienteId] = useState('')
  return (
    <form noValidate className="space-y-7" onSubmit={async (e) => {
      e.preventDefault()
      const a = validarDueno(dueno), b = validarMascota(mascota); setEd(a); setEm(b)
      if (Object.keys(a).length || Object.keys(b).length || !cuando.hora) return
      if (await intentar(() => crearCita({ servicioId, dueno, mascota, ...cuando, observaciones: obs }, 'panel'), 'Cita creada y confirmada')) cerrar()
    }}>
      {clientes.length > 0 && <div className="grid gap-5 sm:grid-cols-2">
        <Campo etiqueta="Cliente registrado (opcional)"><select className="campo" value={clienteId} onChange={(e) => { const c = clientes.find((x) => x.id === e.target.value); setClienteId(e.target.value); setD(c ? { nombre: c.nombre, telefono: c.telefono, correo: c.correo } : DUENO); setM(MASCOTA) }}><option value="">Cliente nuevo</option>{clientes.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></Campo>
        {clienteId && <Campo etiqueta="Mascota registrada"><select className="campo" onChange={(e) => { const m = mascotas.find((x) => x.id === e.target.value); setM(m ? { nombre: m.nombre, especie: m.especie, raza: m.raza, edad: m.edad, peso: m.peso, notas: m.notas } : MASCOTA) }}><option value="">Mascota nueva</option>{mascotas.filter((m) => m.clienteId === clienteId).map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}</select></Campo>}
      </div>}
      <CamposDueno v={dueno} set={setD} e={ed} />
      <CamposMascota v={mascota} set={setM} e={em} />
      <Campo etiqueta="Servicio"><select className="campo" value={servicioId} onChange={(e) => { setS(e.target.value); setC({ fecha: '', hora: '' }) }}><option value="">Elige un servicio</option>{servicios.filter((s) => s.activo).map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}</select></Campo>
      {servicioId && <SelectorHorario key={servicioId} servicioId={servicioId} {...cuando} cambiar={(fecha, hora) => setC({ fecha, hora })} />}
      <Campo etiqueta="Observaciones (opcional)"><textarea className="campo" value={obs} onChange={(e) => setO(e.target.value)} /></Campo>
      <button type="submit" disabled={!cuando.hora} className="boton b-coral">Crear cita</button>
    </form>
  )
}

export function Resumen() {
  const { citas, clientes, mascotas, ajustes } = useDatos()
  const h = ahora(ajustes.zona)
  const n = (e: EstadoCita) => citas.filter((c) => c.estado === e).length
  const orden = (a: Cita, b: Cita) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)
  const pendientes = citas.filter((c) => c.estado === 'pendiente').sort(orden)
  const proximas = citas.filter((c) => c.estado === 'confirmada' && c.fecha >= h.fecha).sort(orden).slice(0, 8)
  const falta = [[!ajustes.contacto.whatsapp, 'Número de WhatsApp'], [!ajustes.contacto.direccion, 'Dirección'], [!ajustes.horario.publicado, 'Horario de atención'], [!ajustes.fundadora.foto, 'Foto de la fundadora'], [true, 'Precios y duraciones']].filter(([x]) => x).map(([, t]) => t)
  return (
    <>
      <Cabecera titulo="Resumen" />
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-linea/12 lg:grid-cols-6">
        {([['Citas en total', citas.length], ['Por aprobar', n('pendiente')], ['Confirmadas', n('confirmada')], ['Completadas', n('completada')], ['Clientes', clientes.length], ['Mascotas', mascotas.length]] as const).map(([t, v]) => <div key={t} className="flex flex-col-reverse bg-papel p-5"><dt className="text-sm">{t}</dt><dd className="text-3xl font-bold tracking-tight text-titulo tabular-nums">{v}</dd></div>)}
      </dl>
      <h2 className="mt-10 mb-4 text-xl font-bold">Solicitudes por aprobar</h2>
      <ListaCitas citas={pendientes} vacio={<Vacio titulo="No hay solicitudes pendientes" />} />
      <h2 className="mt-10 mb-4 text-xl font-bold">Próximas citas</h2>
      <ListaCitas citas={proximas} vacio={<Vacio titulo="No hay citas confirmadas próximas" />} />
      <h2 className="mt-10 mb-3 text-xl font-bold">Antes de publicar el sitio, revisa</h2>
      <ul className="list-disc space-y-1 pl-5">{falta.map((t) => <li key={String(t)}>{t}</li>)}</ul>
    </>
  )
}
