import { useState } from 'react'
import { Link } from 'react-router'
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { useDatos } from '../datos/almacen'
import { enlaceWhatsApp } from '../datos/agenda'
import { Foto, Revelar, Seo, Titular, Vacio } from '../componentes/base'
import { Rejilla } from '../componentes/Galeria'
import { Horario, Redes } from '../componentes/Marco'
import { CierreReserva, Fundadora } from './Inicio'

export function Nosotros() {
  const { nosotros: n } = useDatos().ajustes
  return (
    <>
      <Seo titulo="Nosotros" descripcion="Conoce la forma en que cuidamos a cada mascota." />
      <section className="contenedor grid items-end gap-8 pt-36 pb-16 lg:grid-cols-[1.3fr_1fr] lg:pt-44 lg:pb-24">
        <Titular nivel="h1" escrita="Cuidamos a quienes" className="!text-[clamp(2.3rem,5.2vw,4.6rem)]">siempre te acompañan</Titular>
        <p className="bajada max-w-lg lg:pb-3">{n.filosofia}</p>
      </section>
      <Fundadora enlace={false} />
      {n.historia && <section className="contenedor seccion !pb-0"><Titular escrita="Nuestra">historia</Titular><p className="bajada mt-6 max-w-3xl whitespace-pre-line">{n.historia}</p></section>}
      <section className="contenedor seccion grid gap-12 !pb-0 lg:grid-cols-2 lg:gap-20">
        <Revelar><Foto src="https://images.unsplash.com/photo-1625277743460-43716b93507a" alt="Un caniche negro en la mesa de grooming" tamanos="(min-width:1024px) 50vw, 100vw" className="aspect-[5/4] w-full rounded-[2.25rem] object-[50%_30%]" /></Revelar>
        <div className="self-center"><Titular escrita="Nuestra">misión</Titular><p className="bajada mt-5">{n.mision}</p>
          <dl className="mt-9 divide-y divide-linea/15 border-y border-linea/15">{n.valores.map((v) => <div key={v.titulo} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr]"><dt className="font-bold text-titulo">{v.titulo}</dt><dd>{v.texto}</dd></div>)}</dl></div>
      </section>
      {n.equipo.length > 0 && <section className="contenedor seccion !pb-0"><Titular escrita="Nuestro">equipo</Titular><ul className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">{n.equipo.map((p) => <li key={p.nombre} className="border-t-2 border-coral pt-4"><strong className="block text-lg text-titulo">{p.nombre}</strong>{p.rol}</li>)}</ul></section>}
      <CierreReserva />
    </>
  )
}

export function Galeria() {
  const { fotos, categoriasGaleria } = useDatos()
  const [cat, setCat] = useState('')
  const lista = fotos.filter((f) => f.publicada && (!cat || f.categoriaId === cat))
  return (
    <>
      <Seo titulo="Galería de grooming" descripcion="Cortes, baños y detalles de grooming para perros y gatos." />
      <section className="contenedor pt-36 lg:pt-44">
        <Titular nivel="h1" escrita="El resultado" className="!text-[clamp(2.4rem,5.4vw,4.8rem)]">se ve en su cara</Titular>
        <div role="group" aria-label="Filtrar la galería" className="mt-9 mb-8 flex flex-wrap gap-2.5">{[{ id: '', nombre: 'Todas' }, ...categoriasGaleria].map((c) => <button key={c.id} type="button" className="filtro" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.nombre}</button>)}</div>
        <div className="min-h-80">{lista.length ? <Rejilla key={cat} fotos={lista} /> : <Vacio titulo="Aún no hay fotos en esta categoría">Las publicaremos aquí muy pronto.</Vacio>}</div>
      </section>
      <CierreReserva />
    </>
  )
}

export function Contacto() {
  const { contacto: c, redes, horario, nombre } = useDatos().ajustes
  const datos = [
    { I: Phone, t: 'Teléfono', v: c.telefono, h: `tel:${c.telefono}` }, { I: Mail, t: 'Correo', v: c.correo, h: `mailto:${c.correo}` },
    { I: MapPin, t: 'Dirección', v: [c.direccion, c.ciudad].filter(Boolean).join(', '), h: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.direccion} ${c.ciudad}`)}` },
  ]
  return (
    <>
      <Seo titulo="Contacto" descripcion={`Teléfono, WhatsApp, dirección y horarios de ${nombre}.`} />
      <section className="contenedor pt-36 pb-6 lg:pt-44">
        <Titular nivel="h1" escrita="Hablemos de" className="!text-[clamp(2.4rem,5.4vw,4.8rem)]">tu mascota</Titular>
        <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            {c.whatsapp ? <a href={enlaceWhatsApp(c.whatsapp, 'Hola, quisiera información sobre sus servicios.')} target="_blank" rel="noreferrer" className="boton b-coral"><MessageCircle size={18} /> Escribir por WhatsApp</a> : <Link to="/reservar" className="boton b-coral">Reservar cita</Link>}
            <dl className="mt-9 divide-y divide-linea/15 border-y border-linea/15">
              {datos.map(({ I, t, v, h }) => <div key={t} className="flex gap-4 py-5"><I size={21} className="mt-0.5 shrink-0" /><div><dt className="font-bold text-titulo">{t}</dt><dd className="mt-0.5">{v ? <a href={h} {...(h.startsWith('https') && { target: '_blank', rel: 'noreferrer' })} className="underline-offset-4 hover:underline">{v}</a> : 'Por confirmar'}</dd></div></div>)}
            </dl>
            <Redes redes={redes} className="mt-7 text-titulo" />
          </div>
          <div>
            <h2 className="mb-4 text-xl font-bold">Horario de atención</h2>
            <Horario horario={horario} />
            <div className="mt-9 overflow-hidden rounded-[2rem] bg-agua/35">
              {c.direccion ? <iframe title={`Mapa de ${nombre}`} src={`https://www.google.com/maps?q=${encodeURIComponent(`${c.direccion} ${c.ciudad}`)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-80 w-full border-0" /> : <div className="grid h-64 place-items-center p-6 text-center"><p><MapPin className="mx-auto mb-3" />El mapa aparecerá aquí cuando se agregue la dirección.</p></div>}
            </div>
          </div>
        </div>
      </section>
      <CierreReserva />
    </>
  )
}

const LEGAL = {
  privacidad: ['Política de privacidad', [
    ['Qué datos pedimos', 'Al solicitar una cita: tu nombre, teléfono, correo si decides darlo, y los datos de tu mascota.'],
    ['Para qué los usamos', 'Para revisar la solicitud, confirmar la cita y preparar la atención de tu mascota.'],
    ['Tus derechos', 'Puedes pedirnos consultar, corregir o eliminar tus datos por cualquiera de los medios de la página de contacto.'],
  ]],
  terminos: ['Términos y condiciones', [
    ['Solicitudes de cita', 'Enviar el formulario no garantiza la cita. Queda confirmada cuando el establecimiento la aprueba.'],
    ['Precios y duración', 'Pueden variar según el tamaño, el pelaje y el estado de la mascota. Se acuerdan contigo antes de empezar.'],
    ['Información sobre tu mascota', 'Avísanos de alergias, enfermedades, lesiones o conductas que debamos conocer para atenderla con seguridad.'],
  ]],
} as const
export function Legal({ tipo }: { tipo: keyof typeof LEGAL }) {
  const [titulo, partes] = LEGAL[tipo]
  return <article className="contenedor max-w-3xl pt-36 pb-28 lg:pt-44"><Seo titulo={titulo} /><h1 className="titular">{titulo}</h1>{partes.map(([t, x]) => <section key={t} className="mt-10"><h2 className="text-xl font-bold">{t}</h2><p className="bajada mt-2">{x}</p></section>)}</article>
}
