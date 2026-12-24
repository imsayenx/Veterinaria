import { Link } from 'react-router'
import { ArrowUpRight, Clock } from 'lucide-react'
import { useDatos } from '../datos/almacen'
import { duracion, precio } from '../datos/agenda'
import type { Servicio } from '../datos/tipos'
import { Foto } from './base'

export const rutaServicio = (s: Servicio) => `${s.area === 'grooming' ? '/grooming' : '/servicios-veterinarios'}/${s.slug}`

export function TarjetaServicio({ s, grande = false, className = '' }: { s: Servicio; grande?: boolean; className?: string }) {
  const { ajustes } = useDatos()
  return (
    <article className={`foto-zoom sube group relative isolate flex overflow-hidden rounded-[1.75rem] bg-tinta ${className}`}>
      <Foto src={s.imagen} alt="" tamanos={grande ? '(min-width:1024px) 50vw, 100vw' : '(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw'} className="absolute inset-0 -z-10 h-full w-full" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-tinta via-tinta/75 via-50% to-transparent to-90%" />
      <div className="mt-auto w-full p-5 text-nieve sm:p-6">
        <h3 className={`font-bold tracking-tight text-nieve ${grande ? 'text-3xl lg:text-4xl' : 'text-xl'}`}>
          <Link to={rutaServicio(s)} viewTransition className="after:absolute after:inset-0">{s.nombre}</Link>
        </h3>
        <p className={`mt-1.5 text-nieve/90 ${grande ? 'max-w-md text-lg' : 'text-[0.95rem]'}`}>{s.resumen}</p>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold text-agua"><span>{precio(s, ajustes)}</span><span className="inline-flex items-center gap-1.5"><Clock size={14} />{duracion(s)}</span></p>
        <Link to={`/reservar?servicio=${s.slug}`} viewTransition className="boton b-coral b-chico relative z-10 mt-4">Reservar <ArrowUpRight size={16} /></Link>
      </div>
    </article>
  )
}

const ICONOS: Record<string, string> = { 'consulta-veterinaria': 'consulta', 'revision-general': 'salud', 'atencion-preventiva': 'bienestar', vacunacion: 'vacunas', desparasitacion: 'pastillas', 'seguimiento-de-salud': 'citas' }
export const icono = (s: Servicio, tono: 'blanco' | 'verde') => `/iconos/${ICONOS[s.slug] ?? (s.area === 'grooming' ? 'grooming' : 'consulta')}-${tono}.svg`
export const useServicios = (area: 'grooming' | 'veterinaria') => useDatos().servicios.filter((s) => s.area === area && s.activo).sort((a, b) => a.orden - b.orden)
