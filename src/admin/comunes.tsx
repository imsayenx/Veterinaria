import { useEffect, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { ImagePlus, LoaderCircle } from 'lucide-react'
import { ErrorAgenda, ESTADOS } from '../datos/agenda'
import type { EstadoCita } from '../datos/tipos'
import { Foto, Ventana } from '../componentes/base'

const alFrente = () => { const p = document.getElementById('avisos'); if (p) { if (p.matches(':popover-open')) p.hidePopover(); p.showPopover() } }
const fallo = (t: string) => { alFrente(); toast.error(t) }

export async function intentar(accion: () => Promise<unknown>, exito: string) {
  try { await accion(); alFrente(); toast.success(exito); return true } catch (e) {
    fallo(e instanceof ErrorAgenda ? e.message : 'No se pudo guardar. Inténtalo de nuevo.')
    return false
  }
}

type Pregunta = { titulo: string; texto: string; accion: string }
let abrir: (p: Pregunta, r: (v: boolean) => void) => void = (_, r) => r(false)
export const confirmar = (p: Pregunta) => new Promise<boolean>((r) => abrir(p, r))
export function Confirmador() {
  const [p, setP] = useState<{ p: Pregunta; r: (v: boolean) => void } | null>(null)
  useEffect(() => { abrir = (p, r) => setP({ p, r }) }, [])
  const cerrar = (v: boolean) => { p?.r(v); setP(null) }
  return <Ventana abierta={!!p} cerrar={() => cerrar(false)} titulo={p?.p.titulo ?? ''} ancho="max-w-md"><p className="leading-relaxed">{p?.p.texto}</p><div className="mt-7 flex flex-wrap justify-end gap-3"><button type="button" className="boton b-linea" onClick={() => cerrar(false)}>Volver</button><button type="button" className="boton b-peligro" onClick={() => cerrar(true)}>{p?.p.accion}</button></div></Ventana>
}

const TONOS: Record<EstadoCita, string> = { pendiente: 'bg-coral/40 text-titulo', confirmada: 'bg-agua text-tinta', completada: 'bg-cazador text-nieve', rechazada: 'bg-linea/12 text-titulo', cancelada: 'bg-linea/12 text-titulo' }
export const Estado = ({ e }: { e: EstadoCita }) => <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap ${TONOS[e]}`}>{ESTADOS[e]}</span>

export const Cabecera = ({ titulo, children }: { titulo: string; children?: ReactNode }) => <div className="mb-7 flex flex-wrap items-center justify-between gap-4"><h1 className="text-3xl font-bold tracking-tight">{titulo}</h1>{children}</div>
export const Interruptor = ({ v, set, children }: { v: boolean; set: (v: boolean) => void; children: ReactNode }) => (
  <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold text-titulo"><input type="checkbox" role="switch" checked={v} onChange={(e) => set(e.target.checked)} className="peer sr-only" /><span className="relative h-7 w-12 shrink-0 rounded-full bg-linea/25 transition-colors duration-200 peer-checked:bg-cazador dark:peer-checked:bg-agua dark:peer-checked:after:bg-tinta peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-coral after:absolute after:top-1 after:left-1 after:h-5 after:w-5 after:rounded-full after:bg-nieve after:transition-transform after:duration-200 peer-checked:after:translate-x-5" />{children}</label>
)

async function preparar(archivo: File): Promise<{ url: string; transparente: boolean }> {
  if (!/^image\/(png|jpe?g|webp)$/.test(archivo.type)) throw new ErrorAgenda('Usa una imagen JPG, PNG o WebP.')
  if (archivo.size > 15e6) throw new ErrorAgenda('La imagen pesa más de 15 MB.')
  const m = await createImageBitmap(archivo).catch(() => { throw new ErrorAgenda('No se pudo leer la imagen.') })
  const k = Math.min(1, 1400 / Math.max(m.width, m.height))
  const c = document.createElement('canvas'); c.width = Math.round(m.width * k); c.height = Math.round(m.height * k)
  const x = c.getContext('2d')!; x.drawImage(m, 0, 0, c.width, c.height)
  const px = x.getImageData(0, 0, c.width, c.height).data
  let claros = 0; for (let i = 3; i < px.length; i += 4) if (px[i] < 20) claros++
  return { url: c.toDataURL('image/webp', 0.84), transparente: claros / (px.length / 4) > 0.05 }
}
export function SubirImagen({ etiqueta, valor, cambiar, ayuda }: { etiqueta: string; valor: string; cambiar: (url: string, transparente: boolean) => void; ayuda?: string }) {
  const [ocupado, setOcupado] = useState(false)
  return (
    <div>
      <span className="etiqueta">{etiqueta}</span>
      <div className="flex items-center gap-4">
        {valor && <Foto src={valor} alt="Imagen actual" tamanos="96px" className="h-24 w-24 shrink-0 rounded-2xl bg-agua/30 !object-contain" />}
        <label className="boton b-linea b-chico cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-coral">{ocupado ? <LoaderCircle size={17} className="animate-spin" /> : <ImagePlus size={17} />}{valor ? 'Cambiar imagen' : 'Subir imagen'}
          <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={ocupado} onChange={async (e) => {
            const a = e.target.files?.[0]; e.target.value = ''
            if (!a) return
            setOcupado(true)
            try { const r = await preparar(a); cambiar(r.url, r.transparente) } catch (x) { fallo(x instanceof ErrorAgenda ? x.message : 'No se pudo leer la imagen.') } finally { setOcupado(false) }
          }} />
        </label>
      </div>
      {ayuda && <p className="mt-2 text-sm">{ayuda}</p>}
    </div>
  )
}
