import { Link } from 'react-router'
import { Seo, Titular } from '../componentes/base'
export default function NoEncontrada() {
  return <section className="contenedor grid min-h-[80dvh] place-content-center justify-items-center pt-28 text-center"><Seo titulo="Página no encontrada" privada /><img src="/brand/huella.svg" alt="" className="mb-6 w-20" /><Titular nivel="h1" escrita="Se nos escapó">esta página</Titular><p className="bajada mt-4 max-w-md">Puede que el enlace haya cambiado o que el servicio ya no esté disponible.</p><Link to="/" className="boton b-coral mt-8">Volver al inicio</Link></section>
}
