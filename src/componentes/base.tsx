import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { X } from 'lucide-react'
import { useDatos } from '../datos/almacen'

export function Foto({ src, alt, tamanos = '100vw', className = '', prioridad = false }: { src: string; alt: string; tamanos?: string; className?: string; prioridad?: boolean }) {
  const [falla, setFalla] = useState(false)
  useEffect(() => setFalla(false), [src])
  if (!src || falla) return <div role="img" aria-label={alt} className={`grid place-items-center bg-agua/40 ${className}`}><img src="/iconos/grooming-verde.svg" alt="" className="w-14 opacity-50" /></div>
  const cdn = src.startsWith('https://images.unsplash.com/')
  const url = (w: number) => `${src}?auto=format&fit=max&q=72&w=${w}`
  return (
    <img
      src={cdn ? url(900) : src} srcSet={cdn ? [400, 640, 900, 1300, 1800].map((w) => `${url(w)} ${w}w`).join(', ') : undefined} sizes={cdn ? tamanos : undefined}
      alt={alt} loading={prioridad ? 'eager' : 'lazy'} decoding="async" onError={() => setFalla(true)} className={`bg-agua/30 object-cover ${className}`}
    />
  )
}

export function useVisto<T extends Element>(margen = '-12%') {
  const ref = useRef<T>(null)
  const [visto, setVisto] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisto(true); o.disconnect() } }, { rootMargin: `100000px 0px ${margen} 0px` })
    o.observe(ref.current)
    return () => o.disconnect()
  }, [margen])
  return [ref, visto] as const
}

export function Revelar({ children, className = '', retraso = 0 }: { children: ReactNode; className?: string; retraso?: number }) {
  const [ref, visto] = useVisto<HTMLDivElement>('-8%')
  return <div ref={ref} data-visto={visto} className={`revelar ${className}`} style={{ '--d': `${retraso}ms` } as CSSProperties}>{children}</div>
}

export function Titular({ escrita, children, nivel: N = 'h2', className = '' }: { escrita?: string; children: ReactNode; nivel?: 'h1' | 'h2'; className?: string }) {
  return <N className={`titular ${className}`}>{escrita && <span className="script">{escrita} </span>}{children}</N>
}

export function Seo({ titulo, descripcion, imagen, privada = false, datos }: { titulo: string; descripcion?: string; imagen?: string; privada?: boolean; datos?: object }) {
  const { pathname } = useLocation()
  const { nombre, contacto, descripcion: general } = useDatos().ajustes
  const texto = descripcion ?? general
  const completo = `${titulo}${contacto.ciudad && !privada ? ` en ${contacto.ciudad}` : ''} | ${nombre}`
  useEffect(() => {
    document.title = completo
    const poner = (attr: 'name' | 'property', clave: string, valor: string) => {
      let m = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${clave}"]`)
      if (!m) { m = document.createElement('meta'); m.setAttribute(attr, clave); document.head.append(m) }
      m.content = valor
    }
    poner('name', 'description', texto)
    poner('name', 'robots', privada ? 'noindex, nofollow' : 'index, follow')
    poner('property', 'og:title', completo)
    poner('property', 'og:description', texto)
    poner('property', 'og:url', location.origin + pathname)
    poner('property', 'og:image', imagen?.startsWith('http') ? `${imagen}?auto=format&w=1200&h=630&fit=crop` : `${location.origin}/video/grooming.webp`)
    let c = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!c) { c = document.createElement('link'); c.rel = 'canonical'; document.head.append(c) }
    c.href = location.origin + pathname
  }, [completo, texto, imagen, pathname, privada])
  return datos ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datos).replace(/</g, '\\u003c') }} /> : null
}

export function Campo({ etiqueta, error, ayuda, children, className = '' }: { etiqueta: string; error?: string; ayuda?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="etiqueta">{etiqueta}</span>
      {children}
      {error ? <span role="alert" className="mt-1.5 block text-sm font-semibold text-error">{error}</span> : ayuda && <span className="mt-1.5 block text-sm">{ayuda}</span>}
    </label>
  )
}

export function Ventana({ abierta, cerrar, titulo, children, ancho = 'max-w-xl' }: { abierta: boolean; cerrar: () => void; titulo: string; children: ReactNode; ancho?: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (abierta && !d.open) d.showModal()
    if (!abierta && d.open) d.close()
  }, [abierta])
  return (
    <dialog ref={ref} aria-label={titulo} onClose={cerrar} onMouseDown={(e) => e.target === e.currentTarget && cerrar()} className={`ventana max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto overscroll-contain ${ancho}`}>
      {abierta && (
        <div className="p-6 sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <h2 className="text-2xl font-bold tracking-tight">{titulo}</h2>
            <button type="button" onClick={cerrar} aria-label="Cerrar" className="-mt-1 -mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-agua/40"><X size={20} /></button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}

export function Vacio({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="rounded-3xl border-2 border-dashed border-linea/20 px-6 py-14 text-center">
      <img src="/brand/huella.svg" alt="" className="mx-auto mb-4 w-12" />
      <p className="text-lg font-bold text-titulo">{titulo}</p>
      {children && <div className="mx-auto mt-2 max-w-md">{children}</div>}
    </div>
  )
}
