import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, RotateCw } from 'lucide-react'
import { BotonTema } from '../componentes/BotonTema'
import { Encabezado, Logo } from '../componentes/Marco'
import { VideoFondo } from '../componentes/VideoFondo'
import { Seo, Titular } from '../componentes/base'

const HUELLAS = [[70, 88, 62], [76, 80, 78], [80, 88, 66], [86, 78, 74], [90, 85, 60], [96, 74, 70]]

const Cuatro = () => <svg viewBox="0 0 214 230" preserveAspectRatio="none" className="p404-cuatro"><path fill="currentColor" d="M109 0h55L64 138h60V95h52v43h38v43h-38v49h-52v-49H0v-43Z" /></svg>

export default function NoEncontrada({ mantenimiento = false }: { mantenimiento?: boolean }) {
  return (
    <div className="p404">
      <Seo titulo={mantenimiento ? 'En mantenimiento' : 'Página no encontrada'} privada />
      {mantenimiento ? (
        <header className="contenedor absolute inset-x-0 top-0 z-10 flex h-[76px] items-center justify-between lg:h-[88px]">
          <Logo className="h-12 lg:h-[58px]" />
          <BotonTema className="text-titulo hover:bg-nieve/30" />
        </header>
      ) : <Encabezado />}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 max-md:hidden">
        {HUELLAS.map(([x, y, giro], i) => <span key={x} className="p404-huella" style={{ left: `${x}%`, top: `${y}%`, '--giro': `${giro}deg`, '--d': `${900 + i * 160}ms` } as CSSProperties} />)}
      </div>
      <main className="p404-centro">
        <div aria-hidden="true" className="p404-cifra">
          <Cuatro />
          <div className="p404-cero"><VideoFondo nombre="mascota" className="h-full w-full rounded-[50%]" posicion="object-[73%_50%]" /></div>
          <Cuatro />
        </div>
        <div className="entra relative px-5 text-center" style={{ '--d': '250ms' } as CSSProperties}>
          {mantenimiento ? <Titular nivel="h1" escrita="Estamos en">mantenimiento</Titular> : <Titular nivel="h1" escrita="Se nos escapó">esta página</Titular>}
          <p className="bajada mx-auto mt-3 max-w-md text-titulo">{mantenimiento ? 'Le estamos dando un baño a la web. Vuelve a intentarlo en un rato.' : 'Puede que el enlace haya cambiado o que ya no esté disponible.'}</p>
          {mantenimiento
            ? <button type="button" className="boton b-coral mt-6" onClick={() => location.reload()}><RotateCw size={18} /> Volver a intentar</button>
            : <Link to="/" viewTransition className="boton b-coral mt-6"><ArrowLeft size={18} /> Volver al inicio</Link>}
        </div>
      </main>
    </div>
  )
}
