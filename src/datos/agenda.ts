import { actualizar, id } from './almacen'
import type { Ajustes, Cita, Datos, EstadoCita, Servicio } from './tipos'

export const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
export const ESTADOS: Record<EstadoCita, string> = {
  pendiente: 'Por aprobar', confirmada: 'Confirmada', completada: 'Completada', rechazada: 'Rechazada', cancelada: 'Cancelada',
}
export class ErrorAgenda extends Error {}

export const aMin = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5))
export const aHora = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const utc = (f: string) => new Date(`${f}T00:00:00Z`)
export const sumarDias = (f: string, n: number) => new Date(utc(f).getTime() + n * 864e5).toISOString().slice(0, 10)
export const diaSemana = (f: string) => utc(f).getUTCDay()

export function ahora(zona: string) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: zona, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).map((x) => [x.type, x.value]),
  )
  return { fecha: `${p.year}-${p.month}-${p.day}`, min: Number(p.hour) * 60 + Number(p.minute) }
}
export const fechaLarga = (f: string) => {
  const t = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(utc(f))
  return t[0].toUpperCase() + t.slice(1)
}
export const horaCorta = (h: string) => { const m = aMin(h), n = Math.floor(m / 60); return `${n % 12 || 12}:${h.slice(3)} ${n < 12 ? 'a. m.' : 'p. m.'}` }
export const precio = (s: Servicio, a: Ajustes) =>
  s.precio == null ? 'Precio a consultar' : `${s.precioDesde ? 'Desde ' : ''}${a.moneda} ${s.precio.toLocaleString('es-NI', { maximumFractionDigits: 2 })}`
export const duracion = (s: Servicio) => {
  if (!s.duracion) return 'Duración por confirmar'
  const h = Math.floor(s.duracion / 60), m = s.duracion % 60
  return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(' ')
}

function hayLugar(d: Datos, fecha: string, inicio: number, dur: number, excluir?: string) {
  const otras = d.citas
    .filter((c) => c.fecha === fecha && c.id !== excluir && (c.estado === 'pendiente' || c.estado === 'confirmada'))
    .map((c) => ({ i: aMin(c.hora), f: aMin(c.hora) + c.duracion }))
    .filter((c) => c.i < inicio + dur && c.f > inicio)
  const puntos = [inicio, ...otras.map((c) => c.i).filter((i) => i > inicio)]
  return Math.max(...puntos.map((p) => otras.filter((c) => c.i <= p && c.f > p).length)) < d.ajustes.citas.simultaneas
}

export function horarios(d: Datos, servicioId: string, fecha: string, excluir?: string): string[] {
  const s = d.servicios.find((x) => x.id === servicioId)
  const { citas: c, horario, zona } = d.ajustes
  const hoy = ahora(zona)
  if (!s || fecha < hoy.fecha || fecha > sumarDias(hoy.fecha, c.diasMaximo) || c.cierres.includes(fecha)) return []
  const dia = horario.dias[diaSemana(fecha)]
  if (!dia.abierto) return []
  const dur = s.duracion ?? c.duracionBase
  const minimo = (utc(fecha).getTime() - utc(hoy.fecha).getTime()) / 6e4
  const libres: string[] = []
  for (const t of dia.tramos)
    for (let m = aMin(t.desde); m + dur <= aMin(t.hasta); m += c.intervalo)
      if (minimo + m >= hoy.min + c.antelacionHoras * 60 && hayLugar(d, fecha, m, dur, excluir)) libres.push(aHora(m))
  return [...new Set(libres)]
}

export interface Solicitud {
  servicioId: string; fecha: string; hora: string; observaciones: string
  dueno: { nombre: string; telefono: string; correo: string }
  mascota: { nombre: string; especie: string; raza: string; edad: string; peso: string; notas: string }
}
export const soloDigitos = (t: string) => t.replace(/\D/g, '')

export function validarDueno(v: Solicitud['dueno']) {
  const e: Record<string, string> = {}
  if (v.nombre.trim().length < 3) e.nombre = 'Escribe tu nombre completo.'
  const n = soloDigitos(v.telefono).length
  if (n < 8 || n > 15) e.telefono = 'Escribe un teléfono de al menos 8 dígitos.'
  if (v.correo.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.correo.trim())) e.correo = 'Revisa el correo: falta algo.'
  return e
}
export function validarMascota(v: Solicitud['mascota']) {
  const e: Record<string, string> = {}
  if (!v.nombre.trim()) e.nombre = 'Escribe el nombre de tu mascota.'
  if (!v.especie) e.especie = 'Elige una opción.'
  if (!v.raza.trim()) e.raza = 'Escribe la raza, o «mestizo».'
  if (!v.edad.trim()) e.edad = 'Escribe su edad aproximada.'
  return e
}

const evento = (texto: string) => ({ fecha: new Date().toISOString(), texto })
const igual = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

export async function crearCita(s: Solicitud, origen: 'web' | 'panel'): Promise<Cita> {
  if (Object.keys({ ...validarDueno(s.dueno), ...validarMascota(s.mascota) }).length) throw new ErrorAgenda('Faltan datos por completar.')
  let nueva!: Cita
  await actualizar((d) => {
    const serv = d.servicios.find((x) => x.id === s.servicioId && x.activo)
    if (!serv) throw new ErrorAgenda('Ese servicio ya no está disponible.')
    if (origen === 'web' && !d.ajustes.citas.activas) throw new ErrorAgenda('Las reservas en línea están pausadas.')
    if (!horarios(d, serv.id, s.fecha).includes(s.hora)) throw new ErrorAgenda('Ese horario se acaba de ocupar. Elige otro.')
    const tel = soloDigitos(s.dueno.telefono)
    let cliente = d.clientes.find((c) => soloDigitos(c.telefono) === tel)
    const clientes = cliente ? d.clientes : [...d.clientes, (cliente = {
      id: id(), nombre: s.dueno.nombre.trim(), telefono: s.dueno.telefono.trim(), correo: s.dueno.correo.trim(), notas: '', creado: new Date().toISOString(),
    })]
    let mascota = d.mascotas.find((m) => m.clienteId === cliente!.id && igual(m.nombre, s.mascota.nombre))
    const mascotas = mascota ? d.mascotas : [...d.mascotas, (mascota = { ...s.mascota, nombre: s.mascota.nombre.trim(), id: id(), clienteId: cliente.id })]
    if (d.citas.some((c) => c.mascotaId === mascota!.id && c.servicioId === serv.id && c.fecha === s.fecha && (c.estado === 'pendiente' || c.estado === 'confirmada')))
      throw new ErrorAgenda(`${mascota.nombre} ya tiene este servicio solicitado para ese día.`)
    nueva = {
      id: id(), codigo: id().slice(0, 6).toUpperCase(), clienteId: cliente.id, mascotaId: mascota.id, servicioId: serv.id, servicio: serv.nombre, area: serv.area,
      fecha: s.fecha, hora: s.hora, duracion: serv.duracion ?? d.ajustes.citas.duracionBase, estado: origen === 'web' ? 'pendiente' : 'confirmada',
      observaciones: s.observaciones.trim(), notas: '', origen, creada: new Date().toISOString(),
      historial: [evento(origen === 'web' ? 'Solicitud enviada desde el sitio' : 'Cita creada desde el panel')],
    }
    return { ...d, clientes, mascotas, citas: [...d.citas, nueva] }
  })
  return nueva
}

export const TRANSICIONES: Record<EstadoCita, EstadoCita[]> = {
  pendiente: ['confirmada', 'rechazada', 'cancelada'], confirmada: ['completada', 'cancelada'], completada: [], rechazada: [], cancelada: [],
}
const cambiarCita = (citaId: string, f: (c: Cita, d: Datos) => Cita) =>
  actualizar((d) => ({ ...d, citas: d.citas.map((c) => (c.id === citaId ? f(c, d) : c)) }))

export const cambiarEstado = (citaId: string, estado: EstadoCita) =>
  cambiarCita(citaId, (c) => {
    if (!TRANSICIONES[c.estado].includes(estado)) throw new ErrorAgenda('Esta cita ya cambió de estado.')
    return { ...c, estado, historial: [...c.historial, evento(`Cita ${ESTADOS[estado].toLowerCase()}`)] }
  })
export const reprogramar = (citaId: string, fecha: string, hora: string) =>
  cambiarCita(citaId, (c, d) => {
    if (!TRANSICIONES[c.estado].length) throw new ErrorAgenda('Esta cita ya está cerrada.')
    if (!horarios(d, c.servicioId, fecha, c.id).includes(hora)) throw new ErrorAgenda('Ese horario ya no está libre.')
    return { ...c, fecha, hora, historial: [...c.historial, evento(`Reprogramada para ${fechaLarga(fecha)}, ${horaCorta(hora)}`)] }
  })
export const guardarNotas = (citaId: string, notas: string) => cambiarCita(citaId, (c) => ({ ...c, notas }))

export const enlaceWhatsApp = (numero: string, texto: string) => {
  const n = soloDigitos(numero)
  return `https://wa.me/${n.length === 8 ? `505${n}` : n}?text=${encodeURIComponent(texto)}`
}
