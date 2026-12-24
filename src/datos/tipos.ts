export type Area = 'grooming' | 'veterinaria'
export type EstadoCita = 'pendiente' | 'confirmada' | 'completada' | 'rechazada' | 'cancelada'

export interface Categoria { id: string; area: Area; nombre: string }
export interface Servicio {
  id: string; slug: string; area: Area; categoriaId: string
  nombre: string; resumen: string; detalle: string; incluye: string[]
  imagen: string; duracion: number | null; precio: number | null; precioDesde: boolean
  paquete: boolean; activo: boolean; orden: number
}
export interface Cliente { id: string; nombre: string; telefono: string; correo: string; notas: string; creado: string }
export interface Mascota {
  id: string; clienteId: string; nombre: string; especie: string; raza: string; edad: string; peso: string; notas: string
}
export interface Evento { fecha: string; texto: string }
export interface Cita {
  id: string; codigo: string; clienteId: string; mascotaId: string; servicioId: string
  servicio: string; area: Area; fecha: string; hora: string; duracion: number
  estado: EstadoCita; observaciones: string; notas: string; origen: 'web' | 'panel'; historial: Evento[]; creada: string
}
export interface FotoGaleria {
  id: string; titulo: string; descripcion: string; categoriaId: string
  imagen: string; antes: string; publicada: boolean; muestra: boolean
}
export interface Tramo { desde: string; hasta: string }
export interface Ajustes {
  nombre: string; descripcion: string; logo: string
  hero: { escrita: string; fuerte: string; texto: string }
  fundadora: { etiqueta: string; titular: string; nombre: string; cargo: string; texto: string; foto: string; recorte: boolean }
  nosotros: { historia: string; mision: string; filosofia: string; valores: { titulo: string; texto: string }[]; equipo: { nombre: string; rol: string }[] }
  contacto: { whatsapp: string; telefono: string; correo: string; direccion: string; ciudad: string }
  redes: { instagram: string; facebook: string; tiktok: string }
  horario: { publicado: boolean; dias: { abierto: boolean; tramos: Tramo[] }[] }
  citas: { activas: boolean; simultaneas: number; intervalo: number; antelacionHoras: number; diasMaximo: number; duracionBase: number; cierres: string[] }
  moneda: string; zona: string
}
export interface Datos {
  version: number
  categorias: Categoria[]; servicios: Servicio[]; clientes: Cliente[]; mascotas: Mascota[]; citas: Cita[]
  categoriasGaleria: { id: string; nombre: string }[]; fotos: FotoGaleria[]; ajustes: Ajustes
}
