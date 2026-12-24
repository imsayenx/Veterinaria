import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import type { Cita } from '../datos/tipos'

const motivo = (e: unknown) => {
  const n = e instanceof DOMException ? e.name : ''
  if (n === 'NotAllowedError') return 'El navegador no tiene permiso para usar la cámara. Actívalo en el candado de la barra de direcciones y vuelve a abrir esta ventana.'
  if (n === 'NotFoundError') return 'No encontramos ninguna cámara en este equipo.'
  if (n === 'NotReadableError') return 'Otra aplicación está usando la cámara. Ciérrala y vuelve a intentarlo.'
  return 'No pudimos abrir la cámara.'
}

export function Escaner({ citas, alLeer }: { citas: Cita[]; alLeer: (c: Cita) => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [activa, setActiva] = useState(false)
  const leer = useEffectEvent((texto: string) => {
    const codigo = texto.trim().toUpperCase()
    if (!/^[0-9A-F]{6}$/.test(codigo)) { setAviso('Ese QR no es de un comprobante de cita.'); return false }
    const cita = citas.find((c) => c.codigo === codigo)
    if (!cita) { setAviso(`No hay ninguna cita con el código ${codigo} en este equipo.`); return false }
    alLeer(cita)
    return true
  })
  useEffect(() => {
    let fin = false, reloj = 0, flujo: MediaStream | undefined
    const v = video.current!
    void (async () => {
      try {
        if (!navigator.mediaDevices) { setError('La cámara solo funciona si el sitio se abre con https.'); return }
        const [{ default: jsQR }, f] = await Promise.all([import('jsqr'), navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } }).then((x) => (flujo = x))])
        if (fin) return f.getTracks().forEach((t) => t.stop())
        v.srcObject = f
        await v.play()
        setActiva(true)
        const lienzo = document.createElement('canvas'), ctx = lienzo.getContext('2d', { willReadFrequently: true })!
        const mirar = () => {
          if (fin) return
          if (v.videoWidth) {
            const escala = Math.min(1, 800 / Math.max(v.videoWidth, v.videoHeight))
            lienzo.width = v.videoWidth * escala; lienzo.height = v.videoHeight * escala
            ctx.drawImage(v, 0, 0, lienzo.width, lienzo.height)
            const r = jsQR(ctx.getImageData(0, 0, lienzo.width, lienzo.height).data, lienzo.width, lienzo.height)
            if (r?.data && leer(r.data)) return
          }
          reloj = window.setTimeout(mirar, 150)
        }
        mirar()
      } catch (e) {
        flujo?.getTracks().forEach((t) => t.stop())
        if (!fin) setError(motivo(e))
      }
    })()
    return () => { fin = true; clearTimeout(reloj); flujo?.getTracks().forEach((t) => t.stop()) }
  }, [])
  return (
    <>
      {!error && (
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-tinta">
          <video ref={video} muted playsInline aria-label="Imagen de la cámara" className="h-full w-full object-cover" />
          {activa ? <span className="absolute inset-[18%] rounded-3xl border-4 border-nieve/90" /> : <span className="absolute inset-0 grid place-items-center text-nieve"><LoaderCircle className="animate-spin" size={30} /><span className="sr-only">Abriendo la cámara</span></span>}
        </div>
      )}
      <p role="status" className={`leading-relaxed ${error ? '' : 'mt-5'} ${error || aviso ? 'font-semibold text-titulo' : ''}`}>{error || aviso || 'Coloca el QR del comprobante dentro del recuadro.'}</p>
      {error && <p className="mt-3 leading-relaxed">También puedes escribir el código del comprobante en el buscador de citas.</p>}
    </>
  )
}
