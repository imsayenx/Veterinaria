import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { actualizar, id, useDatos } from '../datos/almacen'
import { duracion, ErrorAgenda, precio, soloDigitos, validarDueno, validarMascota } from '../datos/agenda'
import type { Area, Cliente, FotoGaleria, Mascota, Servicio } from '../datos/tipos'
import { Campo, Foto, Vacio, Ventana } from '../componentes/base'
import { CamposDueno, CamposMascota, DUENO, MASCOTA } from '../componentes/CamposCita'
import { ListaCitas } from './Citas'
import { Cabecera, confirmar, intentar, Interruptor, SubirImagen } from './comunes'

const poner = <T extends { id: string }>(l: T[], x: T) => (l.some((y) => y.id === x.id) ? l.map((y) => (y.id === x.id ? x : y)) : [...l, x])
const slug = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const Editar = ({ t, f }: { t: string; f: () => void }) => <button type="button" onClick={f} aria-label={`Editar ${t}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-agua/40"><Pencil size={18} /></button>
const Borrar = ({ t, f }: { t: string; f: () => void }) => <button type="button" onClick={f} aria-label={`Eliminar ${t}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-coral/30"><Trash2 size={18} /></button>
const lista = 'divide-y divide-linea/12 rounded-3xl bg-papel px-5 shadow-[0_1px_3px_rgba(34,53,45,.08)]'

function Categorias({ items, guardar, borrar }: { items: { id: string; nombre: string }[]; guardar: (id: string, nombre: string) => Promise<unknown>; borrar: (id: string) => Promise<unknown> }) {
  const [nueva, setNueva] = useState('')
  return (
    <div className="space-y-3">
      {items.map((c) => <div key={c.id} className="flex items-center gap-2"><input className="campo" aria-label={`Nombre de ${c.nombre}`} defaultValue={c.nombre} onBlur={(e) => { const v = e.target.value.trim(); if (!v) e.target.value = c.nombre; else if (v !== c.nombre) void intentar(() => guardar(c.id, v), 'Categoría actualizada') }} /><Borrar t={c.nombre} f={() => intentar(() => borrar(c.id), 'Categoría eliminada')} /></div>)}
      <form className="flex gap-2 pt-2" onSubmit={async (e) => { e.preventDefault(); if (nueva.trim() && (await intentar(() => guardar(id(), nueva.trim()), 'Categoría creada'))) setNueva('') }}><input className="campo" placeholder="Nueva categoría" aria-label="Nueva categoría" value={nueva} onChange={(e) => setNueva(e.target.value)} /><button className="boton b-verde" type="submit" disabled={!nueva.trim()}>Agregar</button></form>
    </div>
  )
}

export function Servicios({ area }: { area: Area }) {
  const { servicios, categorias, ajustes } = useDatos()
  const [ed, setEd] = useState<Servicio | null>(null), [cats, setCats] = useState(false)
  const suyos = servicios.filter((s) => s.area === area).sort((a, b) => a.orden - b.orden), suyas = categorias.filter((c) => c.area === area)
  return (
    <>
      <Cabecera titulo={area === 'grooming' ? 'Servicios de grooming' : 'Servicios veterinarios'}><div className="flex flex-wrap gap-2.5"><button type="button" className="boton b-linea" onClick={() => setCats(true)}>Categorías</button><button type="button" className="boton b-coral" disabled={!suyas.length} onClick={() => setEd({ id: '', slug: '', area, categoriaId: suyas[0].id, nombre: '', resumen: '', detalle: '', incluye: [], imagen: '', duracion: null, precio: null, precioDesde: false, paquete: false, activo: true, orden: Math.max(0, ...suyos.map((s) => s.orden)) + 1 })}><Plus size={18} /> Nuevo servicio</button></div></Cabecera>
      <ul className={lista}>
        {suyos.map((s) => <li key={s.id} className="flex flex-wrap items-center gap-4 py-4"><Foto src={s.imagen} alt="" tamanos="64px" className="h-16 w-16 rounded-2xl" /><div className="min-w-40 flex-1"><p className="font-bold text-titulo">{s.nombre}{s.paquete && <span className="font-normal"> · Paquete</span>}</p><p className="text-sm">{precio(s, ajustes)} · {duracion(s)}</p></div><Interruptor v={s.activo} set={(activo) => void intentar(() => actualizar((d) => ({ ...d, servicios: poner(d.servicios, { ...d.servicios.find((x) => x.id === s.id)!, activo }) })), activo ? 'Servicio publicado' : 'Servicio oculto')}>{s.activo ? 'Visible' : 'Oculto'}</Interruptor><Editar t={s.nombre} f={() => setEd(s)} />
          <Borrar t={s.nombre} f={async () => { if (await confirmar({ titulo: `¿Eliminar ${s.nombre}?`, texto: 'Se quitará del sitio y no se puede deshacer. Si solo quieres dejar de ofrecerlo, puedes ocultarlo.', accion: 'Eliminar' })) void intentar(() => actualizar((d) => { if (d.citas.some((c) => c.servicioId === s.id)) throw new ErrorAgenda('Tiene citas asociadas. Ocúltalo en lugar de eliminarlo.'); return { ...d, servicios: d.servicios.filter((x) => x.id !== s.id) } }), 'Servicio eliminado') }} /></li>)}
      </ul>
      <Ventana abierta={!!ed} cerrar={() => setEd(null)} titulo={ed?.id ? 'Editar servicio' : 'Nuevo servicio'} ancho="max-w-2xl">{ed && <FormServicio inicial={ed} categorias={suyas} cerrar={() => setEd(null)} />}</Ventana>
      <Ventana abierta={cats} cerrar={() => setCats(false)} titulo="Categorías"><Categorias items={suyas} guardar={(i, nombre) => actualizar((d) => ({ ...d, categorias: poner(d.categorias, { id: i, area, nombre }) }))} borrar={(i) => actualizar((d) => { if (d.servicios.some((s) => s.categoriaId === i)) throw new ErrorAgenda('Mueve antes sus servicios a otra categoría.'); return { ...d, categorias: d.categorias.filter((c) => c.id !== i) } })} /></Ventana>
    </>
  )
}

function FormServicio({ inicial, categorias, cerrar }: { inicial: Servicio; categorias: { id: string; nombre: string }[]; cerrar: () => void }) {
  const [s, setS] = useState(inicial), [incluye, setInc] = useState(inicial.incluye.join('\n')), [falta, setFalta] = useState(false)
  const num = (v: string) => (v === '' ? null : Math.max(0, Number(v)))
  return (
    <form noValidate className="space-y-5" onSubmit={async (e) => {
      e.preventDefault()
      if (!slug(s.nombre)) return setFalta(true)
      const ok = await intentar(() => actualizar((d) => {
        let u = s.slug || slug(s.nombre)
        while (d.servicios.some((x) => x.area === s.area && x.slug === u && x.id !== s.id)) u += '-2'
        return { ...d, servicios: poner(d.servicios, { ...s, nombre: s.nombre.trim(), slug: u, id: s.id || id(), duracion: s.duracion || null, incluye: incluye.split('\n').map((x) => x.trim()).filter(Boolean) }) }
      }), 'Servicio guardado')
      if (ok) cerrar()
    }}>
      <Campo etiqueta="Nombre" error={falta && !slug(s.nombre) ? 'Escribe el nombre del servicio.' : ''}><input className="campo" maxLength={70} value={s.nombre} aria-invalid={falta && !slug(s.nombre)} onChange={(e) => setS({ ...s, nombre: e.target.value })} /></Campo>
      <Campo etiqueta="Resumen corto"><input className="campo" maxLength={110} value={s.resumen} onChange={(e) => setS({ ...s, resumen: e.target.value })} /></Campo>
      <Campo etiqueta="Descripción"><textarea className="campo" maxLength={900} value={s.detalle} onChange={(e) => setS({ ...s, detalle: e.target.value })} /></Campo>
      <Campo etiqueta="Qué incluye" ayuda="Un elemento por línea."><textarea className="campo" value={incluye} onChange={(e) => setInc(e.target.value)} /></Campo>
      <div className="grid gap-5 sm:grid-cols-3">
        <Campo etiqueta="Precio" ayuda="Vacío: a consultar."><input className="campo" type="number" min={0} step="0.01" inputMode="decimal" value={s.precio ?? ''} onChange={(e) => setS({ ...s, precio: num(e.target.value) })} /></Campo>
        <Campo etiqueta="Minutos" ayuda="Vacío: por confirmar."><input className="campo" type="number" min={0} max={600} step={5} inputMode="numeric" value={s.duracion ?? ''} onChange={(e) => setS({ ...s, duracion: num(e.target.value) })} /></Campo>
        <Campo etiqueta="Categoría"><select className="campo" value={s.categoriaId} onChange={(e) => setS({ ...s, categoriaId: e.target.value })}>{categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></Campo>
      </div>
      <div className="flex flex-wrap gap-x-8"><Interruptor v={s.precioDesde} set={(v) => setS({ ...s, precioDesde: v })}>Mostrar «Desde»</Interruptor><Interruptor v={s.paquete} set={(v) => setS({ ...s, paquete: v })}>Es un paquete</Interruptor></div>
      <SubirImagen etiqueta="Fotografía" valor={s.imagen} cambiar={(imagen) => setS({ ...s, imagen })} />
      <button type="submit" className="boton b-coral">Guardar servicio</button>
    </form>
  )
}

export function Clientes() {
  const { clientes, mascotas, citas } = useDatos()
  const [ed, setEd] = useState<Cliente | null>(null), [ver, setVer] = useState(''), [q, setQ] = useState('')
  const l = clientes.filter((c) => `${c.nombre} ${c.telefono} ${c.correo}`.toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => a.nombre.localeCompare(b.nombre))
  const v = clientes.find((c) => c.id === ver), suyas = citas.filter((c) => c.clienteId === ver)
  return (
    <>
      <Cabecera titulo="Clientes"><button type="button" className="boton b-coral" onClick={() => setEd({ id: '', ...DUENO, notas: '', creado: '' })}><Plus size={18} /> Nuevo cliente</button></Cabecera>
      <input className="campo mb-5 max-w-md" type="search" placeholder="Buscar" aria-label="Buscar clientes" value={q} onChange={(e) => setQ(e.target.value)} />
      {l.length ? <ul className={lista}>{l.map((c) => <li key={c.id} className="flex items-center gap-3 py-3"><button type="button" onClick={() => setVer(c.id)} className="flex-1 py-1 text-left"><strong className="text-titulo">{c.nombre}</strong><span className="block text-sm">{c.telefono} · {mascotas.filter((m) => m.clienteId === c.id).map((m) => m.nombre).join(', ') || 'Sin mascotas'}</span></button><Editar t={c.nombre} f={() => setEd(c)} /><Borrar t={c.nombre} f={async () => { if (await confirmar({ titulo: `¿Eliminar a ${c.nombre}?`, texto: 'También se eliminarán sus mascotas y su historial de citas. No se puede deshacer.', accion: 'Eliminar todo' })) void intentar(() => actualizar((d) => ({ ...d, clientes: d.clientes.filter((x) => x.id !== c.id), mascotas: d.mascotas.filter((x) => x.clienteId !== c.id), citas: d.citas.filter((x) => x.clienteId !== c.id) })), 'Cliente eliminado') }} /></li>)}</ul> : <Vacio titulo={clientes.length ? 'Nadie coincide con la búsqueda' : 'Aún no hay clientes'}>{!clientes.length && 'Se registran solos con cada solicitud, o puedes agregarlos tú.'}</Vacio>}
      <Ventana abierta={!!v} cerrar={() => setVer('')} titulo={v?.nombre ?? ''} ancho="max-w-3xl">{v && <><p>{[v.telefono, v.correo].filter(Boolean).join(' · ')}</p>{v.notas && <p className="mt-2">{v.notas}</p>}<h3 className="mt-6 mb-2 font-bold">Mascotas</h3><p>{mascotas.filter((m) => m.clienteId === v.id).map((m) => `${m.nombre} (${m.raza})`).join(', ') || 'Sin mascotas registradas.'}</p><h3 className="mt-6 mb-3 font-bold">Historial de citas</h3>{suyas.length ? <ListaCitas citas={suyas} /> : <p>Sin citas todavía.</p>}</>}</Ventana>
      <Ventana abierta={!!ed} cerrar={() => setEd(null)} titulo={ed?.id ? 'Editar cliente' : 'Nuevo cliente'}>{ed && <FormCliente inicial={ed} cerrar={() => setEd(null)} />}</Ventana>
    </>
  )
}
function FormCliente({ inicial, cerrar }: { inicial: Cliente; cerrar: () => void }) {
  const [c, setC] = useState(inicial), [e, setE] = useState<Record<string, string>>({})
  return (
    <form noValidate className="space-y-5" onSubmit={async (x) => {
      x.preventDefault(); const er = validarDueno(c); setE(er); if (Object.keys(er).length) return
      if (await intentar(() => actualizar((d) => { if (d.clientes.some((y) => y.id !== c.id && soloDigitos(y.telefono) === soloDigitos(c.telefono))) throw new ErrorAgenda('Ya hay un cliente con ese teléfono.'); return { ...d, clientes: poner(d.clientes, { ...c, id: c.id || id(), creado: c.creado || new Date().toISOString() }) } }), 'Cliente guardado')) cerrar()
    }}><CamposDueno v={c} set={(v) => setC({ ...c, ...v })} e={e} /><Campo etiqueta="Notas"><textarea className="campo" value={c.notas} onChange={(x) => setC({ ...c, notas: x.target.value })} /></Campo><button type="submit" className="boton b-coral">Guardar cliente</button></form>
  )
}

export function Mascotas() {
  const { clientes, mascotas, citas } = useDatos()
  const [ed, setEd] = useState<Mascota | null>(null), [ver, setVer] = useState(''), [q, setQ] = useState('')
  const dueno = (m: Mascota) => clientes.find((c) => c.id === m.clienteId)?.nombre ?? ''
  const l = mascotas.filter((m) => `${m.nombre} ${m.raza} ${dueno(m)}`.toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => a.nombre.localeCompare(b.nombre))
  const v = mascotas.find((m) => m.id === ver), suyas = citas.filter((c) => c.mascotaId === ver)
  return (
    <>
      <Cabecera titulo="Mascotas"><button type="button" className="boton b-coral" disabled={!clientes.length} title={clientes.length ? undefined : 'Registra antes a un cliente'} onClick={() => setEd({ id: '', clienteId: clientes[0].id, ...MASCOTA })}><Plus size={18} /> Nueva mascota</button></Cabecera>
      <input className="campo mb-5 max-w-md" type="search" placeholder="Buscar" aria-label="Buscar mascotas" value={q} onChange={(e) => setQ(e.target.value)} />
      {l.length ? <ul className={lista}>{l.map((m) => <li key={m.id} className="flex items-center gap-3 py-3"><button type="button" onClick={() => setVer(m.id)} className="flex-1 py-1 text-left"><strong className="text-titulo">{m.nombre}</strong><span className="block text-sm">{[m.especie, m.raza, m.edad].filter(Boolean).join(' · ')} · de {dueno(m)}</span></button><Editar t={m.nombre} f={() => setEd(m)} /><Borrar t={m.nombre} f={async () => { if (await confirmar({ titulo: `¿Eliminar a ${m.nombre}?`, texto: 'También se eliminará su historial de citas. No se puede deshacer.', accion: 'Eliminar' })) void intentar(() => actualizar((d) => ({ ...d, mascotas: d.mascotas.filter((x) => x.id !== m.id), citas: d.citas.filter((x) => x.mascotaId !== m.id) })), 'Mascota eliminada') }} /></li>)}</ul> : <Vacio titulo={mascotas.length ? 'Ninguna mascota coincide' : 'Aún no hay mascotas'}>{!clientes.length && 'Registra primero a un cliente.'}</Vacio>}
      <Ventana abierta={!!v} cerrar={() => setVer('')} titulo={v?.nombre ?? ''} ancho="max-w-3xl">{v && <><p>{[v.especie, v.raza, v.edad, v.peso].filter(Boolean).join(' · ')} · de {dueno(v)}</p>{v.notas && <p className="mt-2">{v.notas}</p>}<h3 className="mt-6 mb-3 font-bold">Historial de grooming</h3>{suyas.some((c) => c.area === 'grooming') ? <ListaCitas citas={suyas.filter((c) => c.area === 'grooming')} /> : <p>Sin visitas de grooming.</p>}<h3 className="mt-6 mb-3 font-bold">Historial veterinario</h3>{suyas.some((c) => c.area === 'veterinaria') ? <ListaCitas citas={suyas.filter((c) => c.area === 'veterinaria')} /> : <p>Sin visitas veterinarias.</p>}</>}</Ventana>
      <Ventana abierta={!!ed} cerrar={() => setEd(null)} titulo={ed?.id ? 'Editar mascota' : 'Nueva mascota'}>{ed && <FormMascota inicial={ed} cerrar={() => setEd(null)} />}</Ventana>
    </>
  )
}
function FormMascota({ inicial, cerrar }: { inicial: Mascota; cerrar: () => void }) {
  const { clientes } = useDatos()
  const [m, setM] = useState(inicial), [e, setE] = useState<Record<string, string>>({})
  return <form noValidate className="space-y-5" onSubmit={async (x) => { x.preventDefault(); const er = validarMascota(m); setE(er); if (!Object.keys(er).length && (await intentar(() => actualizar((d) => ({ ...d, mascotas: poner(d.mascotas, { ...m, id: m.id || id() }) })), 'Mascota guardada'))) cerrar() }}><Campo etiqueta="Cliente"><select className="campo" value={m.clienteId} onChange={(x) => setM({ ...m, clienteId: x.target.value })}>{clientes.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></Campo><CamposMascota v={m} set={(v) => setM({ ...m, ...v })} e={e} /><button type="submit" className="boton b-coral">Guardar mascota</button></form>
}

export function GaleriaPanel() {
  const { fotos, categoriasGaleria: cs } = useDatos()
  const [ed, setEd] = useState<FotoGaleria | null>(null), [cats, setCats] = useState(false), [falta, setFalta] = useState(false)
  const guardar = (f: FotoGaleria) => actualizar((d) => ({ ...d, fotos: d.fotos.some((x) => x.id === f.id) ? poner(d.fotos, f) : [f, ...d.fotos] }))
  return (
    <>
      <Cabecera titulo="Galería"><div className="flex flex-wrap gap-2.5"><button type="button" className="boton b-linea" onClick={() => setCats(true)}>Categorías</button><button type="button" className="boton b-coral" disabled={!cs.length} onClick={() => { setFalta(false); setEd({ id: '', titulo: '', descripcion: '', categoriaId: cs[0].id, imagen: '', antes: '', publicada: true, muestra: false }) }}><Plus size={18} /> Subir foto</button></div></Cabecera>
      {fotos.some((f) => f.muestra) && <p className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-suave px-5 py-4 text-titulo">Hay fotos de muestra publicadas. Elimínalas cuando tengas las tuyas.<button type="button" className="boton b-linea b-chico" onClick={async () => { if (await confirmar({ titulo: '¿Quitar las fotos de muestra?', texto: 'Tus propias fotos se conservan.', accion: 'Quitar' })) void intentar(() => actualizar((d) => ({ ...d, fotos: d.fotos.filter((f) => !f.muestra) })), 'Fotos de muestra eliminadas') }}>Quitar las de muestra</button></p>}
      {fotos.length ? <ul className={lista}>{fotos.map((f) => <li key={f.id} className="flex flex-wrap items-center gap-4 py-3"><Foto src={f.imagen} alt="" tamanos="64px" className="h-16 w-16 rounded-2xl" /><div className="min-w-36 flex-1"><p className="font-bold text-titulo">{f.titulo}</p><p className="text-sm">{cs.find((c) => c.id === f.categoriaId)?.nombre}{f.muestra && ' · Muestra'}</p></div><Interruptor v={f.publicada} set={(publicada) => void intentar(() => guardar({ ...f, publicada }), publicada ? 'Foto publicada' : 'Foto oculta')}>{f.publicada ? 'Publicada' : 'Oculta'}</Interruptor><Editar t={f.titulo} f={() => { setFalta(false); setEd(f) }} /><Borrar t={f.titulo} f={async () => { if (await confirmar({ titulo: '¿Eliminar esta foto?', texto: 'No se puede deshacer.', accion: 'Eliminar' })) void intentar(() => actualizar((d) => ({ ...d, fotos: d.fotos.filter((x) => x.id !== f.id) })), 'Foto eliminada') }} /></li>)}</ul> : <Vacio titulo="La galería está vacía">Sube la primera foto de tus trabajos.</Vacio>}
      <Ventana abierta={!!ed} cerrar={() => setEd(null)} titulo={ed?.id ? 'Editar foto' : 'Subir foto'}>{ed && (
        <form noValidate className="space-y-5" onSubmit={async (e) => { e.preventDefault(); if (!ed.imagen || !ed.titulo.trim()) return setFalta(true); if (await intentar(() => guardar({ ...ed, id: ed.id || id() }), 'Foto guardada')) setEd(null) }}>
          <SubirImagen etiqueta="Fotografía o resultado final" valor={ed.imagen} cambiar={(imagen) => setEd({ ...ed, imagen, muestra: false })} />
          <SubirImagen etiqueta="Foto de «antes» (opcional)" valor={ed.antes} cambiar={(antes) => setEd({ ...ed, antes })} ayuda="Si la agregas, los visitantes podrán deslizar para comparar." />
          <Campo etiqueta="Título"><input className="campo" maxLength={80} value={ed.titulo} onChange={(e) => setEd({ ...ed, titulo: e.target.value })} /></Campo>
          <Campo etiqueta="Descripción (opcional)"><textarea className="campo" maxLength={300} value={ed.descripcion} onChange={(e) => setEd({ ...ed, descripcion: e.target.value })} /></Campo>
          <Campo etiqueta="Categoría"><select className="campo" value={ed.categoriaId} onChange={(e) => setEd({ ...ed, categoriaId: e.target.value })}>{cs.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></Campo>
          {falta && <p role="alert" className="font-semibold text-error">Agrega una foto y un título.</p>}
          <button type="submit" className="boton b-coral">Guardar foto</button>
        </form>)}</Ventana>
      <Ventana abierta={cats} cerrar={() => setCats(false)} titulo="Categorías de la galería"><Categorias items={cs} guardar={(i, nombre) => actualizar((d) => ({ ...d, categoriasGaleria: poner(d.categoriasGaleria, { id: i, nombre }) }))} borrar={(i) => actualizar((d) => { if (d.fotos.some((f) => f.categoriaId === i)) throw new ErrorAgenda('Mueve antes sus fotos a otra categoría.'); return { ...d, categoriasGaleria: d.categoriasGaleria.filter((c) => c.id !== i) } })} /></Ventana>
    </>
  )
}
