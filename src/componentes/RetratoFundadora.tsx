import type { PointerEvent } from 'react'
import { useDatos } from '../datos/almacen'
import { useVisto } from './base'

export function RetratoFundadora({ className = '' }: { className?: string }) {
  const f = useDatos().ajustes.fundadora
  const [ref, visto] = useVisto<HTMLDivElement>('-20%')
  const sale = f.recorte
  const mover = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = e.currentTarget.getBoundingClientRect(), s = e.currentTarget.firstElementChild as HTMLElement
    s.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 9}deg`)
    s.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -6}deg`)
  }
  const soltar = (e: PointerEvent<HTMLDivElement>) => {
    const s = e.currentTarget.firstElementChild as HTMLElement
    s.style.setProperty('--ry', '0deg'); s.style.setProperty('--rx', '0deg')
  }
  return (
    <div ref={ref} data-visto={visto} onPointerMove={mover} onPointerLeave={soltar} className={`retrato relative mx-auto w-full max-w-[470px] pt-[24%] ${className}`}>
      <div className="retrato-escena">
        <div className="retrato-marco relative aspect-[4/5]">
          <div className="absolute inset-x-[7%] -bottom-7 h-16 rounded-[50%] bg-tinta/45 blur-2xl" />
          <div className="absolute inset-0 rounded-[2rem] bg-nieve shadow-[0_40px_70px_-30px_rgba(34,53,45,.55),inset_0_0_0_1px_rgba(62,92,80,.12)]" />
          <div className="absolute inset-3.5 overflow-hidden rounded-[1.4rem] bg-[radial-gradient(circle_at_50%_30%,#6f9a83,#3e5c50_62%,#2f483e)] shadow-[inset_0_14px_40px_rgba(34,53,45,.55)]">
            <img src="/brand/forma-verdeagua.svg" alt="" className="absolute top-[4%] left-1/2 w-[88%] -translate-x-1/2 opacity-35" />
            <img src="/brand/destello.svg" alt="" className="absolute top-[9%] right-[9%] w-9" />
            {!sale && <img src={f.foto} alt={`${f.nombre}, ${f.cargo}`} className="absolute inset-0 h-full w-full object-cover object-top" />}
          </div>
        </div>
        {sale && (
          <div className="retrato-figura pointer-events-none absolute inset-x-0 bottom-[5.4%] h-[114%]">
            <div className="flex h-full items-end justify-center">
              <img src={f.foto} alt={`${f.nombre}, ${f.cargo}`} className="h-full w-auto max-w-[104%] rounded-b-[1.4rem] object-contain object-bottom drop-shadow-[0_18px_22px_rgba(34,53,45,.5)]" />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
