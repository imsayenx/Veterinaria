import { createBrowserRouter, RouterProvider, useRouteError } from 'react-router'
import { Marco } from './componentes/Marco'
import Inicio from './paginas/Inicio'
import NoEncontrada from './paginas/NoEncontrada'
import { Contacto, Galeria, Legal, Nosotros } from './paginas/Otras'
import { Detalle, Grooming, Veterinarios } from './paginas/Servicios'

function Fallo() {
  const error = useRouteError()
  if (error instanceof Response && error.status === 404) return <NoEncontrada />
  return <main className="grid min-h-dvh place-content-center gap-5 p-8 text-center"><h1 className="titular">Algo no cargó bien</h1><p>Vuelve a cargar la página. Si sigue igual, inténtalo en unos minutos.</p><button type="button" className="boton b-coral mx-auto" onClick={() => location.reload()}>Recargar</button></main>
}
const Cargando = () => <div role="status" className="min-h-dvh"><span className="sr-only">Cargando</span></div>

const enMantenimiento = import.meta.env.MODE === 'mantenimiento'

const rutas = createBrowserRouter([
  ...(enMantenimiento ? [] : [{
    element: <Marco />, errorElement: <Fallo />, hydrateFallbackElement: <Cargando />,
    children: [
      { path: '/', element: <Inicio /> },
      { path: '/grooming', element: <Grooming /> },
      { path: '/grooming/:slug', element: <Detalle key="g" area="grooming" /> },
      { path: '/servicios-veterinarios', element: <Veterinarios /> },
      { path: '/servicios-veterinarios/:slug', element: <Detalle key="v" area="veterinaria" /> },
      { path: '/nosotros', element: <Nosotros /> },
      { path: '/galeria', element: <Galeria /> },
      { path: '/contacto', element: <Contacto /> },
      { path: '/reservar', lazy: async () => ({ Component: (await import('./paginas/Reservar')).default }) },
      { path: '/privacidad', element: <Legal tipo="privacidad" /> },
      { path: '/terminos', element: <Legal tipo="terminos" /> },
    ],
  }]),
  { path: '/mantenimiento', element: <NoEncontrada mantenimiento />, errorElement: <Fallo /> },
  { path: '/panel/*', errorElement: <Fallo />, hydrateFallbackElement: <Cargando />, lazy: async () => ({ Component: (await import('./admin/Panel')).default }) },
  { path: '*', element: <NoEncontrada mantenimiento={enMantenimiento} />, errorElement: <Fallo /> },
])
export default () => <RouterProvider router={rutas} />
