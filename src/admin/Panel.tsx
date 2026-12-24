import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router'
import { Toaster } from 'sonner'
import { CalendarDays, ExternalLink, FileText, Images, LayoutDashboard, LoaderCircle, Menu, PawPrint, Scissors, Settings, Stethoscope, Users, X } from 'lucide-react'
import { useAlmacen } from '../datos/almacen'
import { Seo, Vacio } from '../componentes/base'
import { BotonTema } from '../componentes/BotonTema'
import { Logo } from '../componentes/Marco'
import { Contenido, Negocio } from './Ajustes'
import { Citas, Resumen } from './Citas'
import { Confirmador } from './comunes'
import { Clientes, GaleriaPanel, Mascotas, Servicios } from './Fichas'

const MENU = [['', 'Resumen', LayoutDashboard], ['citas', 'Citas', CalendarDays], ['grooming', 'Grooming', Scissors], ['veterinaria', 'Veterinaria', Stethoscope], ['clientes', 'Clientes', Users], ['mascotas', 'Mascotas', PawPrint], ['galeria', 'Galería', Images], ['contenido', 'Contenido web', FileText], ['ajustes', 'Ajustes', Settings]] as const

export default function Panel() {
  const { listo, datos } = useAlmacen()
  const [menu, setMenu] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { setMenu(false); scrollTo(0, 0) }, [pathname])
  const pendientes = datos.citas.filter((c) => c.estado === 'pendiente').length
  return (
    <div className="min-h-dvh bg-suave/30 lg:grid lg:grid-cols-[16.5rem_1fr]">
      <Seo titulo="Panel" privada />
      <aside className="z-30 bg-tinta text-agua max-lg:sticky max-lg:top-0 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 lg:py-7"><Link to="/panel"><Logo claro className="h-11 lg:h-14" /></Link><div className="flex"><BotonTema className="text-nieve hover:bg-nieve/10" /><button type="button" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label={menu ? 'Cerrar menú' : 'Abrir menú'} className="grid h-11 w-11 place-items-center rounded-full text-nieve lg:hidden">{menu ? <X /> : <Menu />}</button></div></div>
        <nav aria-label="Panel" className={`px-3 pb-5 lg:flex lg:flex-1 lg:flex-col ${menu ? '' : 'max-lg:hidden'}`}>
          {MENU.map(([a, t, I]) => <NavLink key={a} to={`/panel${a && `/${a}`}`} end={!a} className={({ isActive }) => `mb-1 flex min-h-11 items-center gap-3 rounded-2xl px-4 font-semibold transition-colors ${isActive ? 'bg-agua text-tinta' : 'hover:bg-nieve/10 hover:text-nieve'}`}><I size={19} />{t}{a === 'citas' && pendientes > 0 && <span className="ml-auto rounded-full bg-coral px-2 text-sm text-tinta tabular-nums" aria-label={`${pendientes} por aprobar`}>{pendientes}</span>}</NavLink>)}
          <Link to="/" className="mt-4 flex min-h-11 items-center gap-3 px-4 font-semibold hover:text-nieve lg:mt-auto"><ExternalLink size={19} />Ver el sitio</Link>
        </nav>
      </aside>
      <main className="min-w-0 px-4 py-6 sm:px-8 lg:px-12 lg:py-10">
        <p className="mb-8 rounded-2xl bg-coral/30 px-5 py-3.5 text-sm leading-relaxed text-titulo"><strong>Modo de prueba.</strong> Los cambios se guardan solo en este navegador y el panel aún no pide contraseña. Conecta la base de datos antes de publicarlo.</p>
        {listo ? <Routes>
          <Route index element={<Resumen />} /><Route path="citas" element={<Citas />} /><Route path="grooming" element={<Servicios key="g" area="grooming" />} /><Route path="veterinaria" element={<Servicios key="v" area="veterinaria" />} /><Route path="clientes" element={<Clientes />} /><Route path="mascotas" element={<Mascotas />} /><Route path="galeria" element={<GaleriaPanel />} /><Route path="contenido" element={<Contenido />} /><Route path="ajustes" element={<Negocio />} /><Route path="*" element={<Vacio titulo="Esta sección no existe" />} />
        </Routes> : <div role="status" className="grid place-items-center py-32"><LoaderCircle className="animate-spin" size={30} /><span className="sr-only">Cargando</span></div>}
      </main>
      <Confirmador />
      <div id="avisos" popover="manual" className="m-0 h-0 w-0 overflow-visible border-0 bg-transparent p-0"><Toaster position="top-center" toastOptions={{ style: { fontFamily: 'Montserrat, sans-serif', borderRadius: '1rem', background: '#22352d', color: '#fffdf8', border: 0 } }} /></div>
    </div>
  )
}
