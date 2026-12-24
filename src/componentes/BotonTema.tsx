import { Moon, Sun } from 'lucide-react'
import { alternarTema, useTema } from '../tema'

export function BotonTema({ className = '' }: { className?: string }) {
  const oscuro = useTema() === 'oscuro'
  const texto = oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
  return <button type="button" onClick={alternarTema} aria-label={texto} title={texto} className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition-[background-color,transform] duration-150 active:scale-95 ${className}`}>{oscuro ? <Sun size={20} /> : <Moon size={20} />}</button>
}
