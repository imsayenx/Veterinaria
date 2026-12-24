import { useState, type ReactNode } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { actualizar, useDatos } from '../datos/almacen'
import { aMin, DIAS, ErrorAgenda } from '../datos/agenda'
import type { Ajustes } from '../datos/tipos'
import { Campo } from '../componentes/base'
import { Cabecera, intentar, Interruptor, SubirImagen } from './comunes'

const Bloque = ({ titulo, children }: { titulo: string; children: ReactNode }) => <section className="rounded-3xl bg-papel p-6 shadow-[0_1px_3px_rgba(34,53,45,.08)] sm:p-8"><h2 className="mb-6 text-xl font-bold">{titulo}</h2><div className="grid gap-5 sm:grid-cols-2">{children}</div></section>
const Quitar = ({ f }: { f: () => void }) => <button type="button" onClick={f} aria-label="Quitar" className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-coral/30"><Trash2 size={18} /></button>

function useEdicion() {
  const guardado = useDatos().ajustes
  const [a, setA] = useState(guardado)
  const parte = <K extends keyof Ajustes>(k: K) => (v: Partial<Ajustes[K]>) => setA((x) => ({ ...x, [k]: { ...(x[k] as object), ...v } }))
  const texto = (etiqueta: string, v: string, set: (v: string) => void, op: { area?: boolean; ayuda?: string; ancho?: boolean; tipo?: string } = {}) => (
    <Campo etiqueta={etiqueta} ayuda={op.ayuda} className={op.area || op.ancho ? 'sm:col-span-2' : ''}>{op.area ? <textarea className="campo" value={v} onChange={(e) => set(e.target.value)} /> : <input className="campo" type={op.tipo ?? 'text'} value={v} onChange={(e) => set(e.target.value)} />}</Campo>
  )
  const guardar = (validar?: (a: Ajustes) => string | undefined, claves?: (keyof Ajustes)[], base = a) => intentar(async () => {
    const error = validar?.(base); if (error) throw new ErrorAgenda(error)
    await actualizar((d) => ({ ...d, ajustes: claves ? { ...d.ajustes, ...Object.fromEntries(claves.map((k) => [k, base[k]])) } : base }))
  }, 'Cambios guardados')
  return { a, setA, parte, texto, guardar }
}
const BotonGuardar = ({ f }: { f: () => void }) => <div className="sticky bottom-4 flex justify-end"><button type="button" onClick={f} className="boton b-coral shadow-lg">Guardar cambios</button></div>

export function Contenido() {
  const { a, setA, parte, texto, guardar } = useEdicion()
  const h = parte('hero'), f = parte('fundadora'), n = parte('nosotros')
  return (
    <div className="space-y-6">
      <Cabecera titulo="Contenido web" />
      <Bloque titulo="Portada">{texto('Primera línea (manuscrita)', a.hero.escrita, (v) => h({ escrita: v }))}{texto('Segunda línea', a.hero.fuerte, (v) => h({ fuerte: v }))}{texto('Texto', a.hero.texto, (v) => h({ texto: v }), { area: true })}</Bloque>
      <Bloque titulo="Fundadora">
        <div className="sm:col-span-2"><SubirImagen etiqueta="Retrato" valor={a.fundadora.foto} cambiar={(foto, recorte) => f({ foto, recorte })} ayuda={!a.fundadora.foto ? 'Para que salga del marco, usa un PNG o WebP con fondo transparente, de la cintura hacia arriba.' : a.fundadora.recorte ? 'Fondo transparente detectado: el efecto 3D está activo.' : 'Esta foto tiene fondo, así que se mostrará dentro del marco. Recórtala para activar el efecto 3D.'} />{a.fundadora.foto && <button type="button" className="enlace mt-3 text-sm" onClick={() => f({ foto: '', recorte: false })}>Quitar la foto</button>}</div>
        {texto('Etiqueta', a.fundadora.etiqueta, (v) => f({ etiqueta: v }))}{texto('Titular', a.fundadora.titular, (v) => f({ titular: v }))}{texto('Nombre', a.fundadora.nombre, (v) => f({ nombre: v }))}{texto('Cargo', a.fundadora.cargo, (v) => f({ cargo: v }))}{texto('Texto', a.fundadora.texto, (v) => f({ texto: v }), { area: true })}
      </Bloque>
      <Bloque titulo="Nosotros">
        {texto('Historia del negocio', a.nosotros.historia, (v) => n({ historia: v }), { area: true, ayuda: 'Si la dejas vacía, la sección no se muestra.' })}{texto('Misión', a.nosotros.mision, (v) => n({ mision: v }), { area: true })}{texto('Filosofía de atención', a.nosotros.filosofia, (v) => n({ filosofia: v }), { area: true })}
        <div className="space-y-3 sm:col-span-2"><p className="etiqueta">Valores</p>{a.nosotros.valores.map((v, i) => <div key={i} className="flex gap-2"><input aria-label="Valor" className="campo max-w-44" value={v.titulo} onChange={(e) => n({ valores: a.nosotros.valores.map((x, j) => (j === i ? { ...x, titulo: e.target.value } : x)) })} /><input aria-label="Descripción del valor" className="campo" value={v.texto} onChange={(e) => n({ valores: a.nosotros.valores.map((x, j) => (j === i ? { ...x, texto: e.target.value } : x)) })} /><Quitar f={() => n({ valores: a.nosotros.valores.filter((_, j) => j !== i) })} /></div>)}<button type="button" className="boton b-linea b-chico" onClick={() => n({ valores: [...a.nosotros.valores, { titulo: '', texto: '' }] })}><Plus size={16} /> Agregar valor</button></div>
        <div className="space-y-3 sm:col-span-2"><p className="etiqueta">Equipo</p>{a.nosotros.equipo.map((v, i) => <div key={i} className="flex gap-2"><input aria-label="Nombre" placeholder="Nombre" className="campo" value={v.nombre} onChange={(e) => n({ equipo: a.nosotros.equipo.map((x, j) => (j === i ? { ...x, nombre: e.target.value } : x)) })} /><input aria-label="Función" placeholder="Función" className="campo" value={v.rol} onChange={(e) => n({ equipo: a.nosotros.equipo.map((x, j) => (j === i ? { ...x, rol: e.target.value } : x)) })} /><Quitar f={() => n({ equipo: a.nosotros.equipo.filter((_, j) => j !== i) })} /></div>)}<button type="button" className="boton b-linea b-chico" onClick={() => n({ equipo: [...a.nosotros.equipo, { nombre: '', rol: '' }] })}><Plus size={16} /> Agregar persona</button></div>
      </Bloque>
      <BotonGuardar f={() => { const limpio = { ...a, nosotros: { ...a.nosotros, valores: a.nosotros.valores.filter((v) => v.titulo.trim()), equipo: a.nosotros.equipo.filter((v) => v.nombre.trim()) } }; setA(limpio); void guardar(undefined, ['hero', 'fundadora', 'nosotros'], limpio) }} />
    </div>
  )
}

export function Negocio() {
  const { a, setA, parte, texto, guardar } = useEdicion()
  const [cierre, setCierre] = useState('')
  const c = parte('contacto'), r = parte('redes'), ci = parte('citas'), h = parte('horario')
  const dia = (i: number, v: Partial<Ajustes['horario']['dias'][0]>) => h({ dias: a.horario.dias.map((d, j) => (j === i ? { ...d, ...v } : d)) })
  const numero = (etiqueta: string, k: 'simultaneas' | 'intervalo' | 'antelacionHoras' | 'diasMaximo' | 'duracionBase', min: number, max: number, ayuda?: string) => <Campo etiqueta={etiqueta} ayuda={ayuda}><input className="campo" type="number" min={min} max={max} value={a.citas[k]} onChange={(e) => ci({ [k]: Number(e.target.value) })} onBlur={(e) => ci({ [k]: Math.min(max, Math.max(min, Math.round(Number(e.target.value) || min))) })} /></Campo>
  return (
    <div className="space-y-6">
      <Cabecera titulo="Ajustes del negocio" />
      <Bloque titulo="Identidad">{texto('Nombre comercial', a.nombre, (v) => setA({ ...a, nombre: v }))}{texto('Moneda', a.moneda, (v) => setA({ ...a, moneda: v }))}{texto('Descripción breve', a.descripcion, (v) => setA({ ...a, descripcion: v }), { area: true })}<div className="sm:col-span-2"><SubirImagen etiqueta="Logotipo" valor={a.logo} cambiar={(logo) => setA({ ...a, logo })} ayuda="Sin imagen se usa el logotipo oficial del manual de marca." />{a.logo && <button type="button" className="enlace mt-3 text-sm" onClick={() => setA({ ...a, logo: '' })}>Volver al logotipo oficial</button>}</div></Bloque>
      <Bloque titulo="Contacto">{texto('WhatsApp', a.contacto.whatsapp, (v) => c({ whatsapp: v }), { tipo: 'tel', ayuda: 'Con código de país.' })}{texto('Teléfono', a.contacto.telefono, (v) => c({ telefono: v }), { tipo: 'tel' })}{texto('Correo', a.contacto.correo, (v) => c({ correo: v }), { tipo: 'email' })}{texto('Ciudad', a.contacto.ciudad, (v) => c({ ciudad: v }), { ayuda: 'Se añade a los títulos para buscadores.' })}{texto('Dirección', a.contacto.direccion, (v) => c({ direccion: v }), { ancho: true })}</Bloque>
      <Bloque titulo="Redes sociales">{texto('Instagram', a.redes.instagram, (v) => r({ instagram: v }), { tipo: 'url', ayuda: 'Enlace completo, con https://' })}{texto('Facebook', a.redes.facebook, (v) => r({ facebook: v }), { tipo: 'url' })}{texto('TikTok', a.redes.tiktok, (v) => r({ tiktok: v }), { tipo: 'url' })}</Bloque>
      <Bloque titulo="Horario">
        <div className="sm:col-span-2"><Interruptor v={a.horario.publicado} set={(v) => h({ publicado: v })}>Mostrar el horario en el sitio</Interruptor><p className="mt-1 text-sm">El horario de abajo es provisional. Ajústalo antes de publicarlo. Las reservas ya lo usan.</p></div>
        <ul className="divide-y divide-linea/12 sm:col-span-2">{[1, 2, 3, 4, 5, 6, 0].map((i) => { const d = a.horario.dias[i]; return <li key={i} className="flex flex-wrap items-start gap-x-6 gap-y-2 py-3"><div className="w-40"><Interruptor v={d.abierto} set={(v) => dia(i, { abierto: v })}>{DIAS[i]}</Interruptor></div>{d.abierto ? <div className="space-y-2">{d.tramos.map((t, j) => <div key={j} className="flex items-center gap-2"><input type="time" aria-label={`${DIAS[i]}, abre`} className="campo !w-auto" value={t.desde} onChange={(e) => dia(i, { tramos: d.tramos.map((x, k) => (k === j ? { ...x, desde: e.target.value } : x)) })} />a<input type="time" aria-label={`${DIAS[i]}, cierra`} className="campo !w-auto" value={t.hasta} onChange={(e) => dia(i, { tramos: d.tramos.map((x, k) => (k === j ? { ...x, hasta: e.target.value } : x)) })} />{d.tramos.length > 1 && <Quitar f={() => dia(i, { tramos: d.tramos.filter((_, k) => k !== j) })} />}</div>)}<button type="button" className="enlace text-sm" onClick={() => dia(i, { tramos: [...d.tramos, { desde: '14:00', hasta: '18:00' }] })}>Agregar otro turno</button></div> : <span className="py-2.5">Cerrado</span>}</li> })}</ul>
      </Bloque>
      <Bloque titulo="Disponibilidad de citas">
        <div className="sm:col-span-2"><Interruptor v={a.citas.activas} set={(v) => ci({ activas: v })}>Aceptar reservas desde el sitio</Interruptor></div>
        {numero('Citas al mismo tiempo', 'simultaneas', 1, 20)}{numero('Minutos entre horarios', 'intervalo', 10, 240)}{numero('Horas mínimas de antelación', 'antelacionHoras', 0, 168)}{numero('Días máximos hacia adelante', 'diasMaximo', 1, 365)}{numero('Duración si el servicio no la indica', 'duracionBase', 10, 480, 'En minutos.')}
        <div className="sm:col-span-2"><p className="etiqueta">Días cerrados</p><div className="flex flex-wrap items-center gap-2"><input type="date" aria-label="Día cerrado" className="campo !w-auto" value={cierre} onChange={(e) => setCierre(e.target.value)} /><button type="button" className="boton b-linea b-chico" disabled={!cierre} onClick={() => { ci({ cierres: [...new Set([...a.citas.cierres, cierre])].sort() }); setCierre('') }}>Agregar</button></div><ul className="mt-3 flex flex-wrap gap-2">{a.citas.cierres.map((x) => <li key={x} className="flex items-center rounded-full bg-suave pl-4 text-sm font-semibold text-titulo">{x}<Quitar f={() => ci({ cierres: a.citas.cierres.filter((y) => y !== x) })} /></li>)}</ul></div>
      </Bloque>
      <BotonGuardar f={() => guardar((x) => {
        if (!x.nombre.trim()) return 'Escribe el nombre comercial.'
        if (Object.values(x.redes).some((u) => u && !/^https:\/\/\S+\.\S+/.test(u))) return 'Los enlaces de redes deben empezar por https://'
        for (const [i, d] of x.horario.dias.entries()) if (d.abierto) { const t = [...d.tramos].sort((p, q) => p.desde.localeCompare(q.desde)); if (t.some((p, j) => !p.desde || !p.hasta || aMin(p.desde) >= aMin(p.hasta) || (j > 0 && aMin(t[j - 1].hasta) > aMin(p.desde)))) return `Revisa los turnos del ${DIAS[i].toLowerCase()}: hay horas al revés o encimadas.` }
      }, ['nombre', 'moneda', 'descripcion', 'logo', 'contacto', 'redes', 'horario', 'citas'])} />
    </div>
  )
}
