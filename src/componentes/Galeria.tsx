import { useState } from 'react'
import { ChevronLeft, ChevronRight, MoveHorizontal } from 'lucide-react'
import type { FotoGaleria } from '../datos/tipos'
import { Foto, Ventana } from './base'

export function Comparador({ foto, className = '' }: { foto: FotoGaleria; className?: string }) {
  const [x, setX] = useState(50)
  return (
    <div className={`relative overflow-hidden rounded-2xl ${className}`}>
      <Foto src={foto.imagen} alt={`Después: ${foto.titulo}`} className="h-full w-full" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}><Foto src={foto.antes} alt={`Antes: ${foto.titulo}`} className="h-full w-full" /></div>
      <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-nieve" style={{ left: `${x}%` }}><span className="absolute top-1/2 left-1/2 grid h-11 w-11 -translate-1/2 place-items-center rounded-full bg-nieve text-tinta shadow-lg"><MoveHorizontal size={18} /></span></div>
      <span className="absolute top-3 left-3 rounded-full bg-tinta/80 px-3 py-1 text-xs font-bold text-nieve">Antes</span>
      <span className="absolute top-3 right-3 rounded-full bg-tinta/80 px-3 py-1 text-xs font-bold text-nieve">Después</span>
      <input type="range" min={0} max={100} value={x} onChange={(e) => setX(Number(e.target.value))} aria-label="Comparar antes y después" className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
    </div>
  )
}

export function Rejilla({ fotos }: { fotos: FotoGaleria[] }) {
  const [i, setI] = useState<number | null>(null)
  const f = i == null ? null : fotos[i]
  const ir = (n: number) => setI((v) => (v == null ? v : (v + n + fotos.length) % fotos.length))
  return (
    <>
      <ul className="columns-2 gap-3 sm:gap-4 lg:columns-4">
        {fotos.map((p, n) => (
          <li key={p.id} className="mb-3 break-inside-avoid sm:mb-4">
            <button type="button" onClick={() => setI(n)} aria-label={`Ampliar: ${p.titulo}`} className="foto-zoom relative block w-full overflow-hidden rounded-2xl">
              <Foto src={p.imagen} alt={p.titulo} tamanos="(min-width:1024px) 25vw, 50vw" className={`w-full ${['aspect-[4/5]', 'aspect-square', 'aspect-[3/4]', 'aspect-[5/4]'][n % 4]}`} />
              {p.antes && <span className="absolute top-3 left-3 rounded-full bg-tinta/80 px-3 py-1 text-xs font-bold text-nieve">Antes y después</span>}
              {p.muestra && <span className="absolute bottom-3 left-3 rounded-full bg-nieve/90 px-3 py-1 text-xs font-semibold text-tinta">Foto de muestra</span>}
            </button>
          </li>
        ))}
      </ul>
      <Ventana abierta={!!f} cerrar={() => setI(null)} titulo={f?.titulo ?? ''} ancho="max-w-3xl">
        {f && (
          <div onKeyDown={(e) => { if ((e.target as HTMLElement).tagName === 'INPUT') return; if (e.key === 'ArrowRight') ir(1); if (e.key === 'ArrowLeft') ir(-1) }}>
            {f.antes ? <Comparador foto={f} className="aspect-square max-h-[62dvh] w-full" /> : <Foto src={f.imagen} alt={f.titulo} tamanos="768px" className="max-h-[62dvh] w-full rounded-2xl !object-contain" />}
            <div className="mt-5 flex items-center justify-between gap-4">
              <p>{f.descripcion || (f.muestra ? 'Imagen de muestra. No es un trabajo del establecimiento.' : '')}</p>
              {fotos.length > 1 && <div className="flex shrink-0 gap-2"><button type="button" onClick={() => ir(-1)} aria-label="Foto anterior" className="boton b-linea !px-3"><ChevronLeft size={20} /></button><button type="button" onClick={() => ir(1)} aria-label="Foto siguiente" className="boton b-linea !px-3"><ChevronRight size={20} /></button></div>}
            </div>
          </div>
        )}
      </Ventana>
    </>
  )
}
