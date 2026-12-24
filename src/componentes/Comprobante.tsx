import { useState } from 'react'
import { Check, Download, LoaderCircle } from 'lucide-react'
import { crearComprobante, qr, type DatosComprobante } from '../datos/comprobante'

function Qr({ codigo }: { codigo: string }) {
  const { size, tramos } = qr(codigo)
  return (
    <svg viewBox={`-3 -3 ${size + 6} ${size + 6}`} role="img" aria-label={`Código QR de la cita ${codigo}`} shapeRendering="crispEdges" className="mx-auto mt-3 w-40 rounded-xl bg-white">
      <path className="fill-tinta" d={tramos.map((t) => `M${t.x} ${t.y}h${t.ancho}v1h-${t.ancho}z`).join('')} />
    </svg>
  )
}

export function Comprobante({ v }: { v: DatosComprobante }) {
  const filas = [['Cliente', v.cliente], ['Teléfono', v.telefono], ['Mascota', v.mascota], ['Especie', v.especie], ['Servicio', v.servicio], ['Fecha', v.fecha], ['Hora', v.hora]]
  return (
    <section aria-label="Comprobante de cita" className="comprobante mx-auto w-full max-w-sm overflow-hidden rounded-3xl bg-nieve text-tinta shadow-[0_24px_60px_-20px_rgba(20,32,26,.45)]">
      <div className="relative overflow-hidden bg-cazador px-6 py-6">
        <span className="absolute -top-20 -right-14 h-40 w-52 rounded-full bg-cazador-osc" />
        <img src="/brand/logo-negativo.svg" alt="Veterinaria" className="relative mx-auto h-14 w-auto" />
      </div>
      <div className="px-6 pt-6 pb-5">
        <h2 className="text-center text-lg font-bold !text-cazador uppercase">Comprobante de cita</h2>
        <p className="mt-1 text-center text-sm">Presenta este comprobante en caja al llegar</p>
        <div className="mt-5 rounded-2xl bg-agua/40 px-5 py-4 text-center">
          <p className="text-xs font-semibold">Código de cita</p>
          <p className="mt-1 text-3xl font-bold tracking-[0.12em] tabular-nums">{v.codigo}</p>
          <Qr codigo={v.codigo} />
          <p className="mt-3 text-sm font-semibold">{v.situacion}</p>
        </div>
        <dl className="mt-4 text-sm">
          {filas.map(([t, x]) => <div key={t} className="grid grid-cols-[5.5rem_1fr] gap-3 border-b border-agua py-2.5"><dt>{t}</dt><dd className="min-w-0 font-semibold break-words">{x}</dd></div>)}
          {v.observaciones && <div className="pt-3"><dt>Notas</dt><dd className="mt-1 line-clamp-4 font-semibold break-words">{v.observaciones}</dd></div>}
        </dl>
        <ul className="mt-5 list-disc space-y-1 rounded-2xl bg-champan py-3.5 pr-4 pl-9 text-sm marker:text-coral"><li>Llega 10 minutos antes de tu hora.</li><li>Si no puedes asistir, avísanos con tiempo.</li></ul>
        <p className="mt-5 text-center font-script text-3xl text-cazador">¡Te esperamos!</p>
      </div>
      <svg viewBox="0 0 400 34" preserveAspectRatio="none" className="block h-8 w-full" aria-hidden="true">
        <path className="fill-coral" d="M0 6Q60 0 130 5T270 4T400 6V34H0Z" /><path className="fill-agua" d="M0 12Q70 18 150 12T300 13T400 11V34H0Z" /><path className="fill-cazador" d="M0 20Q90 24 180 21T320 19T400 21V34H0Z" />
      </svg>
    </section>
  )
}

export function BotonComprobante({ v, className = 'b-coral' }: { v: DatosComprobante; className?: string }) {
  const [estado, setEstado] = useState<'listo' | 'creando' | 'hecho' | 'error'>('listo')
  const descargar = async () => {
    setEstado('creando')
    try {
      const url = URL.createObjectURL(await crearComprobante(v))
      const a = Object.assign(document.createElement('a'), { href: url, download: `Comprobante-${v.codigo}.pdf` })
      document.body.append(a); a.click(); a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
      setEstado('hecho')
    } catch { setEstado('error') }
  }
  return (
    <>
      <button type="button" className={`boton ${className}`} disabled={estado === 'creando'} onClick={descargar}>
        {estado === 'creando' ? <><LoaderCircle size={18} className="animate-spin" /> Preparando…</> : estado === 'hecho' ? <><Check size={18} /> Descargar otra vez</> : <><Download size={18} /> Descargar comprobante</>}
      </button>
      <p role="status" className={estado === 'error' ? 'order-last w-full font-semibold text-error' : 'sr-only'}>{estado === 'error' ? 'No pudimos crear el comprobante. Inténtalo de nuevo.' : estado === 'hecho' ? 'Comprobante generado' : ''}</p>
    </>
  )
}
