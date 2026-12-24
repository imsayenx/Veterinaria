import { useEffect, useRef, useState } from 'react'

export function VideoFondo({ nombre, movil, className = '', posicion = '' }: { nombre: string; movil?: string; className?: string; posicion?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [archivo] = useState(() => (movil && matchMedia('(max-width: 767px)').matches ? movil : nombre))
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const v = ref.current!
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() })
    o.observe(v)
    return () => o.disconnect()
  }, [])
  return (
    <div className={`overflow-hidden ${className}`}>
      <video ref={ref} src={`/video/${archivo}.mp4`} poster={`/video/${archivo}.webp`} muted loop playsInline preload="metadata" aria-hidden="true" className={`h-full w-full object-cover ${posicion}`} />
    </div>
  )
}
