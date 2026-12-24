import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useDatos } from '../datos/almacen'
import { ahora, diaSemana, fechaLarga, horaCorta, horarios, sumarDias } from '../datos/agenda'

export function SelectorHorario({ servicioId, fecha, hora, cambiar, excluir }: { servicioId: string; fecha: string; hora: string; cambiar: (fecha: string, hora: string) => void; excluir?: string }) {
  const datos = useDatos()
  const hoy = ahora(datos.ajustes.zona).fecha
  const limite = sumarDias(hoy, datos.ajustes.citas.diasMaximo)
  const [mes, setMes] = useState((fecha || hoy).slice(0, 7))
  const dias = useMemo(() => {
    const n = new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5)), 0)).getUTCDate()
    return Array.from({ length: n }, (_, i) => { const f = `${mes}-${String(i + 1).padStart(2, '0')}`; return { f, libre: horarios(datos, servicioId, f, excluir).length > 0 } })
  }, [mes, datos, servicioId, excluir])
  const libres = fecha ? horarios(datos, servicioId, fecha, excluir) : []
  const mover = (n: number) => { const d = new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5)) - 1 + n, 1)); setMes(d.toISOString().slice(0, 7)) }
  const nombre = new Intl.DateTimeFormat('es', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${mes}-01T00:00:00Z`))
  return (
    <div className="grid gap-8 md:grid-cols-[minmax(0,22rem)_1fr]">
      <div>
        <div className="mb-3 flex items-center justify-between">
          <p className="font-bold text-titulo first-letter:uppercase" aria-live="polite">{nombre}</p>
          <div className="flex">
            <button type="button" aria-label="Mes anterior" disabled={mes <= hoy.slice(0, 7)} onClick={() => mover(-1)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-agua/40 disabled:opacity-30"><ChevronLeft size={20} /></button>
            <button type="button" aria-label="Mes siguiente" disabled={mes >= limite.slice(0, 7)} onClick={() => mover(1)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-agua/40 disabled:opacity-30"><ChevronRight size={20} /></button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-sm">
          {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((x) => <span key={x} aria-hidden="true" className="py-1 font-semibold">{x}</span>)}
          {dias.map(({ f, libre }, i) => (
            <button key={f} type="button" disabled={!libre} aria-pressed={f === fecha} aria-label={`${fechaLarga(f)}${libre ? '' : ', sin horarios'}`} onClick={() => cambiar(f, '')} style={i === 0 ? { gridColumnStart: ((diaSemana(f) + 6) % 7) + 1 } : undefined}
              className="aspect-square rounded-full text-[0.95rem] font-semibold text-titulo tabular-nums transition-colors enabled:bg-agua/35 enabled:hover:bg-agua/55 disabled:font-normal disabled:text-texto/45 aria-pressed:!bg-cazador aria-pressed:!text-nieve dark:aria-pressed:!bg-agua dark:aria-pressed:!text-tinta">{Number(f.slice(8))}</button>
          ))}
        </div>
      </div>
      <div aria-live="polite">
        {!fecha ? <p className="md:pt-3">{dias.some((d) => d.libre) ? 'Elige un día para ver los horarios libres.' : 'No quedan horarios este mes. Prueba con el siguiente.'}</p> : (
          <>
            <p className="mb-4 font-bold text-titulo md:pt-3">{fechaLarga(fecha)}</p>
            {libres.length ? <div className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2">{libres.map((h) => <button key={h} type="button" aria-pressed={h === hora} onClick={() => cambiar(fecha, h)} className="filtro !px-2 tabular-nums">{horaCorta(h)}</button>)}</div> : <p>Ese día ya no tiene horarios libres.</p>}
          </>
        )}
      </div>
    </div>
  )
}
