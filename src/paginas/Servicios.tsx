import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { CalendarDays, Check, ChevronDown, Clock, Tag } from 'lucide-react'
import { useAlmacen, useDatos } from '../datos/almacen'
import { duracion, precio } from '../datos/agenda'
import type { Area } from '../datos/tipos'
import { Foto, Revelar, Seo, Titular, Vacio } from '../componentes/base'
import { icono, rutaServicio, TarjetaServicio, useServicios } from '../componentes/servicios'
import { CierreReserva } from './Inicio'
import NoEncontrada from './NoEncontrada'

export function Migas({ pasos }: { pasos: [string, string?][] }) {
  return (
    <nav aria-label="Ruta de navegación" className="text-sm"><ol className="flex flex-wrap gap-2">
      {pasos.map(([t, a], i) => <li key={t} className="flex gap-2">{i > 0 && <span aria-hidden="true">/</span>}{a ? <Link to={a} className="underline-offset-4 hover:underline">{t}</Link> : <span aria-current="page" className="font-semibold text-titulo">{t}</span>}</li>)}
    </ol></nav>
  )
}

const PELAJES = [
  { nombre: 'Rizado', foto: '1652342516868-50eac8c9af0d', texto: 'Suelta poco pelo, pero el rizo atrapa el que se cae y se forman nudos cerca de la piel. Agradece cepillado frecuente y cortes periódicos.', ids: ['cepillado', 'corte-de-pelo', 'hidratacion-del-pelaje'] },
  { nombre: 'Largo y liso', foto: '1709777571247-39ad71a2d86e', texto: 'Se enreda detrás de las orejas, en las axilas y en la cola. Desenredar antes del baño evita que los nudos se aprieten.', ids: ['cepillado', 'bano-y-secado', 'hidratacion-del-pelaje'] },
  { nombre: 'Doble capa', foto: '1760596687383-887f0eeae71b', texto: 'Tiene un subpelo denso que muda por temporadas. Conviene retirarlo con deslanado y conservar el manto exterior.', ids: ['deslanado', 'bano-y-secado', 'cepillado'] },
  { nombre: 'Corto', foto: '1583534778255-5d67d3dcf95d', texto: 'Parece que no necesita nada, pero también muda. Un baño y un buen cepillado retiran el pelo suelto y dan brillo.', ids: ['bano-y-secado', 'corte-de-unas', 'limpieza-de-oidos'] },
]
const FAQ = [
  ['¿Al enviar la solicitud ya tengo la cita?', 'Todavía no. Recibimos tu solicitud, la revisamos y te confirmamos. Hasta entonces aparece como pendiente.'],
  ['¿Cada cuánto conviene el grooming?', 'Depende del pelaje, la edad y la rutina de tu mascota. En la primera visita vemos cómo está su manto y acordamos una frecuencia.'],
  ['¿Y si mi mascota se pone nerviosa?', 'Cuéntalo en las observaciones al reservar. Saber qué le incomoda nos permite preparar la visita e ir a su ritmo.'],
  ['¿Qué servicio elijo si no estoy seguro?', '«Especial según raza y pelaje» es un buen punto de partida: valoramos el manto y te proponemos qué hacer.'],
]

export function Grooming() {
  const servicios = useServicios('grooming')
  const { categorias } = useDatos()
  const [cat, setCat] = useState('')
  const [p, setP] = useState(0)
  const cats = categorias.filter((c) => c.area === 'grooming' && servicios.some((s) => s.categoriaId === c.id))
  const lista = servicios.filter((s) => !cat || s.categoriaId === cat)
  const pelaje = PELAJES[p]
  return (
    <>
      <Seo titulo="Grooming para perros y gatos" descripcion="Baño, corte de pelo para perros, cepillado, deslanado, uñas y oídos. Conoce cada servicio y solicita tu cita." datos={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />
      <section className="relative isolate overflow-hidden pt-36 pb-14 lg:pt-44">
        <img src="/brand/forma-verdeagua.svg" alt="" className="absolute -top-40 -right-32 -z-10 w-[34rem] opacity-45" />
        <div className="contenedor grid items-end gap-8 lg:grid-cols-[1.3fr_1fr]">
          <Titular nivel="h1" escrita="Todo el cuidado" className="!text-[clamp(2.4rem,5.4vw,4.8rem)]">que su pelaje pide</Titular>
          <p className="bajada max-w-lg lg:pb-3">Un baño, un corte o la sesión completa. Mira qué incluye cada servicio y reserva el que tu mascota necesita.</p>
        </div>
      </section>
      <section className="contenedor pb-10">
        <div role="group" aria-label="Filtrar por categoría" className="mb-8 flex flex-wrap gap-2.5">
          {[{ id: '', nombre: 'Todos' }, ...cats].map((c) => <button key={c.id} type="button" className="filtro" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.nombre}</button>)}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lista.map((s) => <TarjetaServicio key={s.id} s={s} className="min-h-[27rem]" />)}
        </div>
        {!lista.length && <Vacio titulo="Todavía no hay servicios publicados" />}
      </section>

      <section className="contenedor seccion">
        <Titular escrita="¿Cómo es">su pelaje?</Titular>
        <div role="group" aria-label="Tipo de pelaje" className="mt-8 flex flex-wrap gap-2.5">{PELAJES.map((x, i) => <button key={x.nombre} type="button" className="filtro" aria-pressed={i === p} onClick={() => setP(i)}>{x.nombre}</button>)}</div>
        <div aria-live="polite" className="mt-8 grid overflow-hidden rounded-[2.25rem] bg-suave/60 md:grid-cols-2">
          <Foto key={pelaje.foto} src={`https://images.unsplash.com/photo-${pelaje.foto}`} alt={`Perro de pelaje ${pelaje.nombre.toLowerCase()}`} tamanos="(min-width:768px) 50vw, 100vw" className="entra aspect-[4/3] h-full w-full md:min-h-[26rem]" />
          <div className="self-center p-7 sm:p-12">
            <h3 className="text-2xl font-bold tracking-tight">{pelaje.nombre}</h3>
            <p className="bajada mt-3">{pelaje.texto}</p>
            <p className="mt-6 font-bold text-titulo">Servicios que le van bien</p>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-3">{servicios.filter((s) => pelaje.ids.includes(s.id)).map((s) => <li key={s.id}><Link to={rutaServicio(s)} viewTransition className="enlace">{s.nombre}</Link></li>)}</ul>
          </div>
        </div>
      </section>

      <section className="contenedor grid gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <Titular escrita="Antes de">venir</Titular>
          <ul className="mt-8 space-y-4">
            {['Dale un paseo corto para que llegue con menos energía.', 'Cuéntanos si tiene alergias, heridas o alguna zona sensible.', 'Trae su correa o transportadora, aunque sea muy tranquilo.', 'Si ya tienes un corte en mente, trae una foto de referencia.'].map((t) => <li key={t} className="flex gap-3.5 leading-relaxed"><Check size={20} className="mt-0.5 shrink-0 text-coral-osc" strokeWidth={3} />{t}</li>)}
          </ul>
        </div>
        <div>
          <Titular escrita="Preguntas">frecuentes</Titular>
          <div className="mt-6 divide-y divide-linea/15">
            {FAQ.map(([q, a]) => <details key={q} className="group py-1"><summary className="flex min-h-14 list-none items-center justify-between gap-4 font-bold text-titulo [&::-webkit-details-marker]:hidden">{q}<ChevronDown size={20} className="shrink-0 transition-transform duration-200 group-open:rotate-180" /></summary><p className="pb-5 leading-relaxed">{a}</p></details>)}
          </div>
        </div>
      </section>
      <CierreReserva />
    </>
  )
}

export function Veterinarios() {
  const servicios = useServicios('veterinaria')
  const { categorias, ajustes } = useDatos()
  return (
    <>
      <Seo titulo="Servicios veterinarios" descripcion="Consulta veterinaria, revisión general, atención preventiva, vacunación y desparasitación. Solicita tu cita en línea." />
      <section className="contenedor pt-28 lg:pt-32">
        <div className="grid items-stretch overflow-hidden rounded-[2.25rem] bg-cazador text-nieve lg:grid-cols-2">
          <div className="self-center p-7 sm:p-12 lg:p-16"><Titular nivel="h1" escrita="Su salud," className="!text-[clamp(2.4rem,5vw,4.4rem)] !text-nieve">con calma y claridad</Titular><p className="bajada mt-6 max-w-lg text-nieve/90">Revisamos, prevenimos y te explicamos cada paso con palabras sencillas.</p><Link to="/reservar?area=veterinaria" viewTransition className="boton b-coral mt-8"><CalendarDays size={18} /> Reservar cita</Link></div>
          <Foto prioridad src="https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def" alt="Una persona revisa con suavidad a un gato atigrado" tamanos="(min-width:1024px) 50vw, 100vw" className="aspect-[4/3] h-full w-full lg:min-h-[34rem]" />
        </div>
      </section>
      {categorias.filter((c) => c.area === 'veterinaria' && servicios.some((s) => s.categoriaId === c.id)).map((c) => (
        <section key={c.id} className="contenedor grid gap-6 pt-16 lg:grid-cols-[18rem_1fr] lg:pt-24">
          <h2 className="titular !text-[clamp(1.8rem,3vw,2.5rem)]">{c.nombre}</h2>
          <ul className="border-t border-linea/20">
            {servicios.filter((s) => s.categoriaId === c.id).map((s) => (
              <li key={s.id} className="grid gap-x-8 gap-y-4 border-b border-linea/20 py-8 sm:grid-cols-[3.5rem_1fr_auto] sm:items-center">
                <img src={icono(s, 'verde')} alt="" className="h-12 w-12 dark:brightness-0 dark:invert" />
                <div><h3 className="text-xl font-bold"><Link to={rutaServicio(s)} viewTransition className="underline-offset-4 hover:underline">{s.nombre}</Link></h3><p className="mt-1.5 max-w-xl leading-relaxed">{s.detalle}</p><p className="mt-2 text-sm font-semibold text-titulo">{precio(s, ajustes)} · {duracion(s)}</p></div>
                <Link to={`/reservar?servicio=${s.slug}`} viewTransition className="boton b-linea justify-self-start">Reservar</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <CierreReserva />
    </>
  )
}

export function Detalle({ area }: { area: Area }) {
  const { slug } = useParams()
  const { listo } = useAlmacen()
  const { ajustes } = useDatos()
  const todos = useServicios(area)
  const s = todos.find((x) => x.slug === slug)
  if (!s) return listo ? <NoEncontrada /> : <div className="min-h-dvh" />
  const base = area === 'grooming' ? '/grooming' : '/servicios-veterinarios'
  return (
    <>
      <Seo titulo={s.nombre} descripcion={`${s.resumen} ${s.detalle}`.slice(0, 158)} imagen={s.imagen} datos={{ '@context': 'https://schema.org', '@type': 'Service', name: s.nombre, description: s.detalle, provider: { '@type': 'LocalBusiness', name: ajustes.nombre } }} />
      <div className="contenedor pt-32 lg:pt-36">
        <Migas pasos={[['Inicio', '/'], [area === 'grooming' ? 'Grooming' : 'Servicios veterinarios', base], [s.nombre]]} />
        <div className="mt-8 grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
          <Foto prioridad src={s.imagen} alt={s.nombre} tamanos="(min-width:1024px) 50vw, 100vw" className="aspect-[4/5] max-h-[70dvh] w-full rounded-[2.25rem]" />
          <div>
            <h1 className="titular">{s.nombre}</h1>
            <p className="mt-4 text-xl font-medium text-titulo">{s.resumen}</p>
            <p className="bajada mt-4">{s.detalle}</p>
            {s.incluye.length > 0 && <><h2 className="mt-8 font-bold">Qué incluye</h2><ul className="mt-3 space-y-2.5">{s.incluye.map((x) => <li key={x} className="flex gap-3"><Check size={20} className="shrink-0 text-coral-osc" strokeWidth={3} />{x}</li>)}</ul></>}
            <p className="mt-8 flex flex-wrap gap-x-7 gap-y-2 font-semibold text-titulo"><span className="flex items-center gap-2"><Tag size={18} />{precio(s, ajustes)}</span><span className="flex items-center gap-2"><Clock size={18} />{duracion(s)}</span></p>
            <Link to={`/reservar?servicio=${s.slug}`} viewTransition className="boton b-coral mt-8"><CalendarDays size={18} /> Reservar {s.nombre.toLowerCase()}</Link>
          </div>
        </div>
        <section className="pt-24">
          <h2 className="text-2xl font-bold tracking-tight">También te puede interesar</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{todos.filter((x) => x.id !== s.id).slice(0, 3).map((x) => <Revelar key={x.id}><TarjetaServicio s={x} className="h-full min-h-[22rem]" /></Revelar>)}</div>
        </section>
      </div>
      <CierreReserva />
    </>
  )
}
