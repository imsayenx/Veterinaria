import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { CalendarDays, Menu, X } from 'lucide-react'
import { useDatos } from '../datos/almacen'
import { DIAS, horaCorta } from '../datos/agenda'
import { BotonTema } from './BotonTema'
import type { Ajustes } from '../datos/tipos'

const NAV = [['/', 'Inicio'], ['/grooming', 'Grooming'], ['/servicios-veterinarios', 'Servicios veterinarios'], ['/nosotros', 'Nosotros'], ['/galeria', 'Galería'], ['/contacto', 'Contacto']]

export function Logo({ claro = false, className = '' }: { claro?: boolean; className?: string }) {
  const { logo, nombre } = useDatos().ajustes
  const img = (src: string, extra = '') => <img src={src} alt={nombre} className={`w-auto object-contain ${className} ${extra}`} />
  if (logo) return img(logo)
  return claro ? img('/brand/logo-negativo.svg') : <>{img('/brand/logo.svg', 'dark:hidden')}{img('/brand/logo-negativo.svg', 'hidden dark:block')}</>
}

export function Encabezado() {
  const { pathname } = useLocation()
  const [pegada, setPegada] = useState(false)
  const [abierto, setAbierto] = useState(false)
  useEffect(() => {
    const f = () => setPegada(scrollY > 12)
    f(); addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])
  useEffect(() => setAbierto(false), [pathname])
  useEffect(() => {
    document.documentElement.style.overflow = abierto ? 'hidden' : ''
    const f = (e: KeyboardEvent) => e.key === 'Escape' && setAbierto(false)
    addEventListener('keydown', f)
    return () => { removeEventListener('keydown', f); document.documentElement.style.overflow = '' }
  }, [abierto])
  return (
    <>
      <header data-pegada={pegada} className="barra fixed inset-x-0 top-0 z-40">
        <div className="contenedor flex h-[76px] items-center justify-between gap-4 lg:h-[88px]">
          <Link to="/" viewTransition className="shrink-0"><Logo className="h-12 lg:h-[58px]" /></Link>
          <nav aria-label="Principal" className="hidden items-center gap-2 xl:flex">
            {NAV.map(([a, t]) => (
              <NavLink key={a} to={a} end={a === '/'} viewTransition className={({ isActive }) => `relative rounded-full px-2.5 py-2 text-[0.86rem] whitespace-nowrap text-titulo transition-colors after:absolute after:inset-x-3 after:bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-coral after:transition-transform after:duration-200 hover:after:scale-x-100 xl:px-3 xl:text-[0.92rem] ${isActive ? 'font-bold after:scale-x-100' : 'font-medium after:scale-x-0'}`}>{t}</NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1 sm:gap-3">
            <BotonTema className="text-titulo hover:bg-agua/40" />
            <Link to="/reservar" viewTransition className="boton b-coral max-sm:hidden"><CalendarDays size={17} /> Reservar cita</Link>
            <button type="button" onClick={() => setAbierto(true)} aria-expanded={abierto} aria-controls="menu" aria-label="Abrir menú" className="grid h-12 w-12 place-items-center rounded-full text-titulo hover:bg-agua/40 xl:hidden"><Menu size={24} /></button>
          </div>
        </div>
      </header>
      <div id="menu" data-abierto={abierto} role="dialog" aria-modal="true" aria-label="Menú" inert={!abierto} className="menu-movil fixed inset-0 z-50 flex flex-col overflow-y-auto bg-fondo xl:hidden">
        <div className="contenedor flex h-[76px] shrink-0 items-center justify-between">
          <Logo className="h-12" />
          <button type="button" onClick={() => setAbierto(false)} aria-label="Cerrar menú" className="grid h-12 w-12 place-items-center rounded-full text-titulo hover:bg-agua/40"><X size={24} /></button>
        </div>
        <nav aria-label="Menú móvil" className="contenedor flex flex-1 flex-col pt-4 pb-8">
          {NAV.map(([a, t]) => <NavLink key={a} to={a} end={a === '/'} onClick={() => setAbierto(false)} className={({ isActive }) => `border-b border-linea/12 py-4 text-[1.4rem] tracking-tight text-titulo ${isActive ? 'font-bold' : 'font-medium'}`}>{t}</NavLink>)}
          <Link to="/reservar" onClick={() => setAbierto(false)} className="boton b-coral mt-8 w-full"><CalendarDays size={18} /> Reservar cita</Link>
        </nav>
      </div>
    </>
  )
}

export const Redes = ({ redes, className = '' }: { redes: Ajustes['redes']; className?: string }) => {
  const lista = [['Instagram', redes.instagram], ['Facebook', redes.facebook], ['TikTok', redes.tiktok]].filter(([, u]) => /^https:\/\//.test(u))
  return lista.length ? <ul className={`flex flex-wrap gap-x-5 gap-y-2 ${className}`}>{lista.map(([n, u]) => <li key={n}><a href={u} target="_blank" rel="noreferrer" className="font-semibold underline decoration-coral decoration-2 underline-offset-4">{n}</a></li>)}</ul> : null
}

export function Horario({ horario, className = '' }: { horario: Ajustes['horario']; className?: string }) {
  if (!horario.publicado) return <p className={className}>Horario por confirmar.</p>
  return (
    <dl className={`space-y-1.5 ${className}`}>
      {[1, 2, 3, 4, 5, 6, 0].map((i) => (
        <div key={i} className="flex justify-between gap-6"><dt>{DIAS[i]}</dt><dd className="text-right tabular-nums">{horario.dias[i].abierto ? horario.dias[i].tramos.map((t) => `${horaCorta(t.desde)} – ${horaCorta(t.hasta)}`).join(', ') : 'Cerrado'}</dd></div>
      ))}
    </dl>
  )
}

function Pie() {
  const { ajustes: a, servicios } = useDatos()
  const activos = servicios.filter((s) => s.activo)
  const { telefono, correo, direccion } = a.contacto
  const col = 'mb-4 text-base font-bold text-nieve'
  const enlace = 'inline-block py-1 transition-colors hover:text-nieve'
  const lista = (area: string, base: string) => activos.filter((s) => s.area === area).map((s) => <li key={s.id}><Link className={enlace} to={`${base}/${s.slug}`}>{s.nombre}</Link></li>)
  return (
    <footer className="bg-tinta text-[0.93rem] text-agua">
      <div className="contenedor grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_.8fr_1.2fr_1.1fr_1.5fr] lg:gap-8 lg:py-20">
        <div className="sm:max-lg:col-span-2">
          <Logo claro className="h-16" />
          <p className="mt-5 max-w-xs leading-relaxed">{a.descripcion}</p>
          <Redes redes={a.redes} className="mt-5 text-nieve" />
        </div>
        <nav aria-label="Navegación del pie"><h2 className={col}>El sitio</h2><ul>{[...NAV.filter(([u]) => u !== '/servicios-veterinarios'), ['/reservar', 'Reservar cita']].map(([u, t]) => <li key={u}><Link className={enlace} to={u}>{t}</Link></li>)}</ul></nav>
        <div><h2 className={col}>Grooming</h2><ul>{lista('grooming', '/grooming')}</ul></div>
        <div><h2 className={col}>Veterinaria</h2><ul>{lista('veterinaria', '/servicios-veterinarios')}</ul></div>
        <div>
          <h2 className={col}>Contacto y horario</h2>
          {telefono && <p><a className={enlace} href={`tel:${telefono}`}>{telefono}</a></p>}
          {correo && <p><a className={enlace} href={`mailto:${correo}`}>{correo}</a></p>}
          {direccion && <p className="py-1">{direccion}</p>}
          <Horario horario={a.horario} className="mt-1" />
        </div>
      </div>
      <div className="border-t border-agua/20">
        <div className="contenedor flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-6 text-sm">
          <p>© {new Date().getFullYear()} {a.nombre}. Las fotografías son ilustrativas.</p>
          <p className="flex gap-6"><Link className={enlace} to="/privacidad">Privacidad</Link><Link className={enlace} to="/terminos">Términos</Link></p>
        </div>
      </div>
    </footer>
  )
}

export function Marco() {
  return (
    <>
      <a href="#contenido" className="fixed top-3 left-3 z-[60] -translate-y-24 rounded-full bg-tinta px-5 py-3 font-semibold text-nieve focus:translate-y-0">Saltar al contenido</a>
      <Encabezado />
      <main id="contenido" tabIndex={-1} className="outline-none"><Outlet /></main>
      <Pie />
      <ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname : l.key)} />
    </>
  )
}
