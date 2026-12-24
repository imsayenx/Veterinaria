import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ArrowLeft, ArrowRight, Check, LoaderCircle, MessageCircle, TriangleAlert } from 'lucide-react'
import { useAlmacen, useDatos } from '../datos/almacen'
import { crearCita, duracion, enlaceWhatsApp, ErrorAgenda, fechaLarga, horaCorta, precio, validarDueno, validarMascota } from '../datos/agenda'
import { datosComprobante } from '../datos/comprobante'
import type { Area, Cita } from '../datos/tipos'
import { Campo, Foto, Seo, Vacio } from '../componentes/base'
import { CamposDueno, CamposMascota, DUENO, MASCOTA } from '../componentes/CamposCita'
import { BotonComprobante, Comprobante } from '../componentes/Comprobante'
import { SelectorHorario } from '../componentes/SelectorHorario'
import { useServicios } from '../componentes/servicios'

const PASOS = ['Servicio', 'Tus datos', 'Tu mascota', 'Fecha y hora', 'Revisar']

export default function Reservar() {
  const { listo } = useAlmacen()
  const { ajustes } = useDatos()
  const grooming = useServicios('grooming'), vet = useServicios('veterinaria')
  const [q] = useSearchParams()
  const inicial = [...grooming, ...vet].find((s) => s.slug === q.get('servicio'))
  const [area, setArea] = useState<Area>(inicial?.area ?? (q.get('area') === 'veterinaria' ? 'veterinaria' : 'grooming'))
  const [servicioId, setServicioId] = useState(inicial?.id ?? '')
  const [paso, setPaso] = useState(0)
  const [dueno, setDueno] = useState(DUENO)
  const [mascota, setMascota] = useState(MASCOTA)
  const [cuando, setCuando] = useState({ fecha: '', hora: '' })
  const [observaciones, setObs] = useState('')
  const [e, setE] = useState<Record<string, string>>({})
  const [aviso, setAviso] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [cita, setCita] = useState<Cita | null>(null)
  const cabeza = useRef<HTMLHeadingElement>(null)
  const primera = useRef(true)
  const servicio = [...grooming, ...vet].find((s) => s.id === servicioId)

  useEffect(() => {
    if (primera.current) { primera.current = false; return }
    cabeza.current?.focus({ preventScroll: true })
    scrollTo({ top: 0 })
  }, [paso, cita])

  const enfocarError = () => requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
  const seguir = () => {
    setAviso('')
    const errores = paso === 1 ? validarDueno(dueno) : paso === 2 ? validarMascota(mascota) : {}
    setE(errores)
    if (Object.keys(errores).length) return enfocarError()
    if (paso === 0 && !servicio) return setAviso('Elige un servicio para continuar.')
    if (paso === 3 && !cuando.hora) return setAviso('Elige un día y una hora para continuar.')
    setPaso(paso + 1)
  }
  const enviar = async () => {
    setEnviando(true); setAviso('')
    try {
      setCita(await crearCita({ servicioId, ...cuando, observaciones, dueno, mascota }, 'web'))
    } catch (x) {
      if (x instanceof ErrorAgenda) {
        setAviso(x.message)
        if (x.message.includes('horario')) { setCuando({ ...cuando, hora: '' }); setPaso(3) }
      } else setAviso('No pudimos guardar tu solicitud. Tus datos siguen aquí: inténtalo de nuevo.')
    } finally { setEnviando(false) }
  }

  if (!listo) return <div className="grid min-h-dvh place-items-center" role="status"><LoaderCircle className="animate-spin" size={32} /><span className="sr-only">Cargando la agenda</span></div>
  const seo = <Seo titulo="Reservar cita" descripcion="Solicita una cita de grooming o veterinaria: elige servicio, día y hora." />

  if (cita) {
    const resumen = `Hola, quiero solicitar una cita.\nServicio: ${cita.servicio}\nFecha: ${fechaLarga(cita.fecha)}, ${horaCorta(cita.hora)}\nMascota: ${mascota.nombre} (${mascota.especie}, ${mascota.raza}, ${mascota.edad})\nA nombre de: ${dueno.nombre}, ${dueno.telefono}${observaciones ? `\nObservaciones: ${observaciones}` : ''}\nReferencia: ${cita.codigo}`
    const comprobante = datosComprobante(cita, dueno, mascota, ajustes.zona)
    return (
      <section className="contenedor grid min-h-dvh items-center gap-12 pt-32 pb-20 lg:grid-cols-[1fr_24rem] lg:gap-20">{seo}
        <div>
          <h1 ref={cabeza} tabIndex={-1} className="titular outline-none"><span className="script">Solicitud guardada,</span> pendiente de aprobación</h1>
          <p className="bajada mt-6 max-w-xl">Descarga el comprobante de <strong className="text-titulo">{mascota.nombre}</strong> y muéstralo en caja al llegar, desde el celular o impreso. Ahí escanearán el QR o buscarán el código <strong className="text-titulo">{cita.codigo}</strong>.</p>
          <p className="bajada mt-3 max-w-xl">Todavía no es una cita confirmada. Lo será cuando el establecimiento la apruebe.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <BotonComprobante v={comprobante} />
            {ajustes.contacto.whatsapp && <a href={enlaceWhatsApp(ajustes.contacto.whatsapp, resumen)} target="_blank" rel="noreferrer" className="boton b-verde"><MessageCircle size={18} /> Enviar por WhatsApp</a>}
            <Link to="/" className="boton b-linea">Volver al inicio</Link>
          </div>
          <div className="mt-8 flex max-w-xl gap-4 rounded-3xl bg-suave p-6 text-titulo">
            <TriangleAlert className="mt-0.5 shrink-0" />
            <div><p className="font-bold">El sitio está en modo de prueba</p><p className="mt-1 leading-relaxed">La solicitud se guardó solo en este navegador y no se ha enviado a la veterinaria. {ajustes.contacto.whatsapp ? 'Envíala por WhatsApp para que la reciban.' : 'El envío se activará al conectar la base de datos.'}</p></div>
          </div>
        </div>
        <Comprobante v={comprobante} />
      </section>
    )
  }
  if (!ajustes.citas.activas) return <section className="contenedor max-w-3xl pt-44 pb-28">{seo}<Vacio titulo="Las reservas en línea están en pausa">Escríbenos desde la <Link className="enlace" to="/contacto">página de contacto</Link>.</Vacio></section>

  const lista = area === 'grooming' ? grooming : vet
  return (
    <section className="contenedor pt-32 pb-24 lg:pt-36">{seo}
      <ol className="mb-10 grid grid-cols-5 gap-2" aria-label="Pasos de la reserva">
        {PASOS.map((p, i) => (
          <li key={p} aria-current={i === paso ? 'step' : undefined}>
            <button type="button" disabled={i >= paso || enviando} onClick={() => { setAviso(''); setE({}); setPaso(i) }} className="w-full text-left disabled:cursor-default">
              <span className="block h-1.5 overflow-hidden rounded-full bg-linea/15"><span className={`block h-full origin-left bg-coral transition-transform duration-300 ease-salida ${i <= paso ? '' : 'scale-x-0'}`} /></span>
              <span className={`mt-2 flex items-center gap-1.5 text-sm max-md:sr-only ${i === paso ? 'font-bold text-titulo' : ''}`}>{i < paso && <Check size={15} strokeWidth={3} />}{p}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_20rem] lg:gap-16">
        <form noValidate onSubmit={(x) => { x.preventDefault(); if (paso < 4) seguir(); else void enviar() }}>
          <h1 ref={cabeza} tabIndex={-1} className="titular mb-8 !text-[clamp(1.9rem,3.4vw,2.9rem)] outline-none">
            {[<><span className="script">¿Qué necesita</span> tu mascota?</>, <><span className="script">¿Con quién</span> hablamos?</>, <><span className="script">Cuéntanos</span> de tu mascota</>, <><span className="script">¿Cuándo</span> les queda bien?</>, <><span className="script">Revisa que</span> todo esté bien</>][paso]}
          </h1>
          {paso === 0 && (
            <>
              <div role="group" aria-label="Tipo de servicio" className="mb-6 flex flex-wrap gap-2.5">{([['grooming', 'Grooming'], ['veterinaria', 'Veterinaria']] as const).map(([a, t]) => <button key={a} type="button" className="filtro" aria-pressed={area === a} onClick={() => setArea(a)}>{t}</button>)}</div>
              <fieldset className="grid gap-3 sm:grid-cols-2"><legend className="sr-only">Servicio</legend>
                {lista.map((s) => (
                  <label key={s.id} className="relative flex cursor-pointer items-center gap-4 rounded-3xl border-2 border-linea/15 p-3 transition-colors hover:border-linea/40 has-checked:border-linea has-checked:bg-agua/30 has-focus-visible:outline-3 has-focus-visible:outline-coral">
                    <input type="radio" name="servicio" className="sr-only" checked={servicioId === s.id} onChange={() => { setServicioId(s.id); setCuando({ fecha: '', hora: '' }); setAviso('') }} />
                    <Foto src={s.imagen} alt="" tamanos="80px" className="h-20 w-20 shrink-0 rounded-2xl" />
                    <span className="flex-1"><strong className="block text-titulo">{s.nombre}</strong><span className="mt-0.5 block text-sm">{precio(s, ajustes)}</span><span className="block text-sm">{duracion(s)}</span></span>
                    {servicioId === s.id && <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-cazador text-nieve"><Check size={15} strokeWidth={3} /></span>}
                  </label>
                ))}
              </fieldset>
            </>
          )}
          {paso === 1 && <CamposDueno v={dueno} set={setDueno} e={e} />}
          {paso === 2 && <CamposMascota v={mascota} set={setMascota} e={e} />}
          {paso === 3 && <SelectorHorario servicioId={servicioId} {...cuando} cambiar={(fecha, hora) => { setCuando({ fecha, hora }); setAviso('') }} />}
          {paso === 4 && servicio && (
            <>
              <dl className="divide-y divide-linea/15 border-y border-linea/15">
                {[['Servicio', `${servicio.nombre} · ${precio(servicio, ajustes)}`, 0], ['Fecha y hora', `${fechaLarga(cuando.fecha)}, ${horaCorta(cuando.hora)}`, 3], ['Mascota', [mascota.nombre, mascota.especie, mascota.raza, mascota.edad, mascota.peso, mascota.notas].filter(Boolean).join(' · '), 2], ['Contacto', [dueno.nombre, dueno.telefono, dueno.correo].filter(Boolean).join(' · '), 1]].map(([t, v, p]) => (
                  <div key={t} className="flex items-start justify-between gap-6 py-4"><div className="min-w-0"><dt className="text-sm">{t}</dt><dd className="font-semibold break-words text-titulo">{v}</dd></div><button type="button" onClick={() => setPaso(p as number)} className="enlace shrink-0 py-1 text-sm" aria-label={`Cambiar ${String(t).toLowerCase()}`}>Cambiar</button></div>
                ))}
              </dl>
              <Campo etiqueta="Observaciones (opcional)" ayuda="Por ejemplo, el corte que tienes en mente." className="mt-7"><textarea className="campo" maxLength={600} value={observaciones} onChange={(x) => setObs(x.target.value)} /></Campo>
            </>
          )}
          {aviso && <p role="alert" className="mt-6 flex items-center gap-3 rounded-2xl bg-coral/25 px-5 py-4 font-semibold text-titulo"><TriangleAlert size={20} className="shrink-0" />{aviso}</p>}
          <div className="mt-9 flex flex-wrap items-center gap-3">
            {paso > 0 && <button type="button" className="boton b-linea" disabled={enviando} onClick={() => { setE({}); setAviso(''); setPaso(paso - 1) }}><ArrowLeft size={17} /> Atrás</button>}
            <button type="submit" className="boton b-coral" disabled={enviando}>{paso < 4 ? <>Continuar <ArrowRight size={17} /></> : enviando ? <><LoaderCircle size={18} className="animate-spin" /> Guardando…</> : 'Enviar solicitud'}</button>
          </div>
        </form>
        <aside className="rounded-[2rem] bg-suave/60 p-6 max-lg:hidden lg:sticky lg:top-28" aria-label="Resumen">
          <h2 className="text-lg font-bold">Tu solicitud</h2>
          {servicio ? <><Foto src={servicio.imagen} alt="" tamanos="320px" className="mt-4 aspect-[4/3] w-full rounded-2xl" /><p className="mt-4 font-bold text-titulo">{servicio.nombre}</p><p className="text-sm">{precio(servicio, ajustes)} · {duracion(servicio)}</p></> : <p className="mt-2">Elige un servicio para empezar.</p>}
          {mascota.nombre && <p className="mt-3">Para <strong className="text-titulo">{mascota.nombre}</strong></p>}
          {cuando.hora && <p className="mt-1">{fechaLarga(cuando.fecha)}, {horaCorta(cuando.hora)}</p>}
          <p className="mt-5 border-t border-linea/15 pt-4 text-sm leading-relaxed">Será una cita cuando el establecimiento la confirme.</p>
        </aside>
      </div>
    </section>
  )
}
