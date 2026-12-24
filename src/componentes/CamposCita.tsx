import type { Solicitud } from '../datos/agenda'
import { Campo } from './base'

type P<T> = { v: T; set: (v: T) => void; e: Record<string, string> }
export const DUENO = { nombre: '', telefono: '', correo: '' }
export const MASCOTA = { nombre: '', especie: '', raza: '', edad: '', peso: '', notas: '' }

export function CamposDueno({ v, set, e }: P<Solicitud['dueno']>) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Campo etiqueta="Nombre completo" error={e.nombre} className="sm:col-span-2"><input className="campo" autoComplete="name" maxLength={80} value={v.nombre} aria-invalid={!!e.nombre} onChange={(x) => set({ ...v, nombre: x.target.value })} /></Campo>
      <Campo etiqueta="Teléfono" error={e.telefono}><input className="campo" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={v.telefono} aria-invalid={!!e.telefono} onChange={(x) => set({ ...v, telefono: x.target.value })} /></Campo>
      <Campo etiqueta="Correo (opcional)" error={e.correo}><input className="campo" type="email" autoComplete="email" maxLength={120} value={v.correo} aria-invalid={!!e.correo} onChange={(x) => set({ ...v, correo: x.target.value })} /></Campo>
    </div>
  )
}

export function CamposMascota({ v, set, e }: P<Solicitud['mascota']>) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Campo etiqueta="Nombre de la mascota" error={e.nombre}><input className="campo" autoComplete="off" maxLength={60} value={v.nombre} aria-invalid={!!e.nombre} onChange={(x) => set({ ...v, nombre: x.target.value })} /></Campo>
      <Campo etiqueta="Especie" error={e.especie}><select className="campo" value={v.especie} aria-invalid={!!e.especie} onChange={(x) => set({ ...v, especie: x.target.value })}><option value="">Elige una opción</option><option>Perro</option><option>Gato</option><option>Otra</option></select></Campo>
      <Campo etiqueta="Raza" error={e.raza}><input className="campo" autoComplete="off" maxLength={60} value={v.raza} aria-invalid={!!e.raza} onChange={(x) => set({ ...v, raza: x.target.value })} /></Campo>
      <Campo etiqueta="Edad" error={e.edad}><input className="campo" autoComplete="off" maxLength={30} value={v.edad} aria-invalid={!!e.edad} onChange={(x) => set({ ...v, edad: x.target.value })} /></Campo>
      <Campo etiqueta="Peso aproximado (opcional)"><input className="campo" autoComplete="off" maxLength={20} value={v.peso} onChange={(x) => set({ ...v, peso: x.target.value })} /></Campo>
      <Campo etiqueta="Algo que debamos saber (opcional)" ayuda="Alergias, miedos o zonas sensibles." className="sm:col-span-2"><textarea className="campo" maxLength={500} value={v.notas} onChange={(x) => set({ ...v, notas: x.target.value })} /></Campo>
    </div>
  )
}
