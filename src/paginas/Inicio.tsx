import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { ArrowRight, CalendarDays, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react'
import { useDatos } from '../datos/almacen'
import { Revelar, Seo, Titular } from '../componentes/base'
import { Rejilla } from '../componentes/Galeria'
import { RetratoFundadora } from '../componentes/RetratoFundadora'
import { icono, rutaServicio, TarjetaServicio, useServicios } from '../componentes/servicios'
import { VideoFondo } from '../componentes/VideoFondo'

const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties
const Palabras = ({ texto, desde }: { texto: string; desde: number }) => <>{texto.split(' ').map((p, i) => <span key={i}><span className="entra-palabra" style={d(desde + i * 70)}>{p}</span> </span>)}</>

function Hero() {
  const { hero } = useDatos().ajustes
  return (
    <section className="relative isolate flex flex-col overflow-hidden md:min-h-[min(100svh,980px)] md:justify-center">
      <VideoFondo nombre="grooming" movil="grooming-movil" className="relative h-[54svh] w-full md:absolute md:inset-0 md:-z-20 md:h-full" posicion="object-[50%_20%] md:object-[70%_40%]" />
      <div className="pointer-events-none absolute inset-0 -z-10 velo hidden md:block" />
      <div className="pointer-events-none absolute inset-x-0 top-[calc(54svh-7rem)] h-28 bg-linear-to-b from-transparent to-fondo md:hidden" />
      <div className="contenedor relative pt-2 pb-12 md:pt-28 md:pb-16">
        <div className="md:max-w-[56%] lg:max-w-[52%]">
          <h1 className="text-[clamp(2.2rem,5.1vw,4.7rem)] leading-[1.02] font-bold tracking-[-0.03em]">
            <span className="block font-script text-[1.2em] leading-[1] font-normal tracking-normal"><Palabras texto={hero.escrita} desde={150} /></span>
            <Palabras texto={hero.fuerte} desde={420} />
          </h1>
          <p className="entra bajada mt-6 max-w-[34rem] md:max-lg:max-w-[19rem] font-medium text-titulo" style={d(700)}>{hero.texto}</p>
          <div className="entra mt-8 flex flex-wrap gap-3" style={d(800)}>
            <Link to="/reservar?area=grooming" viewTransition className="boton b-coral"><CalendarDays size={18} /> Reservar grooming</Link>
            <Link to="/grooming" viewTransition className="boton b-linea bg-fondo/70">Conocer servicios</Link>
          </div>
          <ul className="entra mt-10 flex flex-wrap gap-x-7 gap-y-3 md:max-lg:flex-col text-[0.92rem] font-semibold text-titulo" style={d(900)}>
            <li className="flex items-center gap-2"><HeartHandshake size={19} className="text-texto" />Cuidado con amor</li>
            <li className="flex items-center gap-2"><ShieldCheck size={19} className="text-texto" />Atención profesional</li>
            <li className="flex items-center gap-2"><Sparkles size={19} className="text-texto" />Bienestar para tu mascota</li>
          </ul>
        </div>
      </div>
    </section>
  )
}

export function Fundadora({ enlace = true }: { enlace?: boolean }) {
  const { fundadora: f } = useDatos().ajustes
  if (!f.foto || !f.nombre) return (
    <section className="seccion relative overflow-hidden bg-suave/55">
      <img src="/brand/forma-coral.svg" alt="" className="pointer-events-none absolute -top-24 -right-28 w-[26rem] opacity-25" />
      <img src="/brand/forma-verdeagua.svg" alt="" className="pointer-events-none absolute -bottom-40 -left-32 w-[32rem] opacity-40" />
      <Revelar className="contenedor relative text-center"><h2 lang="en" className="font-script text-[clamp(3rem,9vw,6.5rem)] leading-tight text-titulo">Coming Soon..</h2></Revelar>
    </section>
  )
  return (
    <section className="seccion relative overflow-hidden bg-suave/55" aria-labelledby="fundadora">
      <img src="/brand/forma-coral.svg" alt="" className="pointer-events-none absolute -top-24 -right-28 w-[26rem] opacity-25" />
      <img src="/brand/forma-verdeagua.svg" alt="" className="pointer-events-none absolute -bottom-40 -left-32 w-[32rem] opacity-40" />
      <div className="contenedor relative grid items-center gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <RetratoFundadora />
        <div>
          <Revelar><p className="text-sm font-bold tracking-[0.12em] uppercase">{f.etiqueta}</p></Revelar>
          <Revelar retraso={80}><h2 id="fundadora" className="titular mt-4">{f.titular}</h2></Revelar>
          <Revelar retraso={160}><p className="mt-8 font-script text-[2.5rem] leading-none text-titulo">{f.nombre}</p><p className="mt-1.5 font-semibold">{f.cargo}</p></Revelar>
          <Revelar retraso={240}><p className="bajada mt-6 max-w-xl">{f.texto}</p></Revelar>
          {enlace && <Revelar retraso={320} className="mt-8"><Link to="/nosotros" viewTransition className="boton b-verde">Conoce nuestra historia <ArrowRight size={17} /></Link></Revelar>}
        </div>
      </div>
    </section>
  )
}

export function CierreReserva() {
  return (
    <section className="contenedor seccion">
      <Revelar className="relative isolate overflow-hidden rounded-[2.25rem] bg-banda px-6 py-16 text-center sm:py-24">
        <img src="/brand/forma-champan.svg" alt="" className="absolute -top-28 -left-24 -z-10 w-96 opacity-70" />
        <img src="/brand/forma-coral.svg" alt="" className="absolute -right-24 -bottom-36 -z-10 w-96 opacity-45" />
        <Titular escrita="¿Ya le toca">su cita?</Titular>
        <p className="bajada mx-auto mt-5 max-w-lg text-titulo">Elige el servicio y el horario que prefieras. Revisamos tu solicitud y te confirmamos.</p>
        <Link to="/reservar" viewTransition className="boton b-verde mt-8"><CalendarDays size={18} /> Reservar cita</Link>
      </Revelar>
    </section>
  )
}

export default function Inicio() {
  const { ajustes, fotos } = useDatos()
  const grooming = useServicios('grooming'), vet = useServicios('veterinaria')
  const publicadas = fotos.filter((f) => f.publicada).slice(0, 8)
  const { contacto: c } = ajustes
  return (
    <>
      <Seo titulo="Grooming y veterinaria" descripcion="Grooming para perros y gatos, baño, corte de pelo y servicios veterinarios. Solicita tu cita en línea." datos={{
        '@context': 'https://schema.org', '@type': ['LocalBusiness', 'VeterinaryCare'], name: ajustes.nombre, description: ajustes.descripcion, url: location.origin,
        ...(ajustes.fundadora.foto && ajustes.fundadora.nombre ? { founder: { '@type': 'Person', name: ajustes.fundadora.nombre } } : {}),
        ...(c.telefono && { telephone: c.telefono }), ...(c.correo && { email: c.correo }),
        ...(c.direccion && { address: { '@type': 'PostalAddress', streetAddress: c.direccion, addressLocality: c.ciudad || undefined } }),
      }} />
      <Hero />

      <section className="contenedor seccion">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6 lg:mb-14">
          <Revelar><Titular escrita="Grooming que">se nota y se siente</Titular></Revelar>
          <Revelar retraso={80}><Link to="/grooming" viewTransition className="enlace">Ver todo el grooming</Link></Revelar>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:auto-rows-[21rem] lg:grid-cols-4">
          {grooming.slice(0, 7).map((s, i) => (
            <Revelar key={s.id} retraso={(i % 4) * 60} className={i === 0 ? 'sm:col-span-2 lg:row-span-2' : i === 5 || i === 6 ? 'lg:col-span-2' : ''}>
              <TarjetaServicio s={s} grande={i === 0} className={`h-full ${i === 0 ? 'min-h-[30rem]' : 'min-h-[21rem]'}`} />
            </Revelar>
          ))}
        </div>
      </section>

      <section className="contenedor grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
        <Revelar><VideoFondo nombre="mascota" className="relative aspect-[5/4] rounded-[2.25rem]" posicion="object-[72%_50%]" /></Revelar>
        <div>
          <Revelar><Titular escrita="Reservar es">fácil y claro</Titular></Revelar>
          <ol className="mt-9 space-y-7">
            {[['Elige el servicio', 'Dinos qué necesita tu mascota. Si tienes dudas con su pelaje, también te orientamos.'], ['Escoge día y hora', 'Solo verás horarios disponibles.'], ['Espera la confirmación', 'Tu solicitud se convierte en cita cuando la revisamos y la aprobamos.']].map(([t, x], i) => (
              <li key={t}><Revelar retraso={i * 80} className="flex gap-5"><span className="font-script text-[2.6rem] leading-[0.9] text-texto" aria-hidden="true">{i + 1}</span><div><h3 className="text-lg font-bold">{t}</h3><p className="mt-1 leading-relaxed">{x}</p></div></Revelar></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="contenedor seccion">
        <div className="overflow-hidden rounded-[2.25rem] bg-cazador text-nieve lg:grid lg:grid-cols-[.85fr_1.15fr]">
          <div className="p-7 sm:p-12 lg:p-14">
            <Titular escrita="También cuidamos" className="!text-nieve">su salud</Titular>
            <p className="bajada mt-5 max-w-md text-nieve/90">Servicios veterinarios para el día a día: revisar, prevenir y acompañar.</p>
            <Link to="/servicios-veterinarios" viewTransition className="boton b-claro mt-8">Ver servicios veterinarios</Link>
          </div>
          <ul className="border-nieve/15 max-lg:border-t lg:border-l">
            {vet.map((s) => (
              <li key={s.id} className="border-b border-nieve/15 last:border-0">
                <Link to={rutaServicio(s)} viewTransition className="group flex items-center gap-5 px-7 py-5 transition-colors hover:bg-cazador-osc sm:px-10">
                  <img src={icono(s, 'blanco')} alt="" className="h-9 w-9 shrink-0" />
                  <span className="flex-1"><strong className="block text-lg">{s.nombre}</strong><span className="text-[0.95rem] text-nieve/85">{s.resumen}</span></span>
                  <ArrowRight size={19} className="shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Fundadora />

      {publicadas.length > 0 && (
        <section className="contenedor seccion !pb-0">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6"><Revelar><Titular escrita="Recién salidos">del grooming</Titular></Revelar><Link to="/galeria" viewTransition className="enlace">Ver la galería</Link></div>
          <Rejilla fotos={publicadas} />
        </section>
      )}
      <CierreReserva />
    </>
  )
}
