import { useSyncExternalStore } from 'react'

export type Tema = 'claro' | 'oscuro'
const raiz = document.documentElement
const medio = matchMedia('(prefers-color-scheme: dark)')
const oyentes = new Set<() => void>()
const delSistema = (): Tema => (medio.matches ? 'oscuro' : 'claro')
const elegido = (): Tema | null => { try { const t = localStorage.getItem('tema'); return t === 'claro' || t === 'oscuro' ? t : null } catch { return null } }

function aplicar() {
  const t = elegido() ?? delSistema()
  raiz.dataset.tema = t
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'oscuro' ? '#16211c' : '#fffdf8')
  oyentes.forEach((f) => f())
}
medio.addEventListener('change', aplicar)
addEventListener('storage', (e) => { if (e.key === 'tema' || e.key === null) aplicar() })
aplicar()

export function alternarTema() {
  const nuevo: Tema = raiz.dataset.tema === 'oscuro' ? 'claro' : 'oscuro'
  const cambiar = () => {
    try { if (nuevo === delSistema()) localStorage.removeItem('tema'); else localStorage.setItem('tema', nuevo) } catch {}
    aplicar()
    raiz.dataset.tema = nuevo
  }
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(cambiar)
  else cambiar()
}
export const useTema = () => useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f) }, () => raiz.dataset.tema as Tema)
