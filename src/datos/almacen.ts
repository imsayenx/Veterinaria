import { useSyncExternalStore } from 'react'
import type { Datos } from './tipos'
import { SEMILLA } from './semilla'

const BD = 'veterinaria', TIENDA = 'datos', CLAVE = 'estado'
let instantanea: { datos: Datos; listo: boolean } = { datos: SEMILLA, listo: false }
const oyentes = new Set<() => void>()
const canal = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('veterinaria')

function publicar(datos: Datos) {
  instantanea = { datos, listo: true }
  oyentes.forEach((f) => f())
}

let conexion: Promise<IDBDatabase> | null = null
const abrir = () =>
  (conexion ??= new Promise((ok, mal) => {
    const p = indexedDB.open(BD, 1)
    p.onupgradeneeded = () => p.result.createObjectStore(TIENDA)
    p.onsuccess = () => ok(p.result)
    p.onerror = () => { conexion = null; mal(p.error) }
  }))

async function leer() {
  const bd = await abrir()
  return new Promise<Datos>((ok, mal) => {
    const p = bd.transaction(TIENDA).objectStore(TIENDA).get(CLAVE)
    p.onsuccess = () => ok(p.result ?? SEMILLA)
    p.onerror = () => mal(p.error)
  })
}

export async function actualizar(cambio: (d: Datos) => Datos): Promise<Datos> {
  const bd = await abrir()
  return new Promise((ok, mal) => {
    const tx = bd.transaction(TIENDA, 'readwrite')
    const tienda = tx.objectStore(TIENDA)
    let nuevo: Datos, fallo: unknown
    const p = tienda.get(CLAVE)
    p.onsuccess = () => {
      try { nuevo = cambio(p.result ?? SEMILLA); tienda.put(nuevo, CLAVE) } catch (e) { fallo = e; tx.abort() }
    }
    tx.oncomplete = () => { publicar(nuevo); canal?.postMessage('cambio'); ok(nuevo) }
    tx.onabort = tx.onerror = () => mal(fallo ?? tx.error ?? new Error('No se pudo guardar.'))
  })
}

const recargar = () => leer().then(publicar, () => publicar(SEMILLA))
canal?.addEventListener('message', recargar)
void recargar()

const suscribir = (f: () => void) => { oyentes.add(f); return () => { oyentes.delete(f) } }
export const useAlmacen = () => useSyncExternalStore(suscribir, () => instantanea)
export const useDatos = () => useAlmacen().datos
export const id = () => crypto.randomUUID()
