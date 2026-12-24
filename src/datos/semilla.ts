import type { Datos, Servicio } from './tipos'

const u = (id: string) => `https://images.unsplash.com/photo-${id}`

type Base = [slug: string, nombre: string, categoriaId: string, foto: string, resumen: string, detalle: string, incluye: string[], paquete?: boolean]

const grooming: Base[] = [
  ['grooming-completo', 'Grooming completo', 'paquetes', '1772437883387-8076cf660c65', 'Baño, corte y detalles en una sola visita.', 'La opción para salir con todo resuelto. Reúne la higiene, el corte y los cuidados de detalle, y el acabado se acuerda contigo antes de empezar.', ['Baño y secado', 'Corte de pelo', 'Cepillado', 'Corte de uñas', 'Limpieza de oídos'], true],
  ['bano-y-secado', 'Baño y secado', 'higiene', '1611173622933-91942d394b04', 'Pelaje limpio, suelto y seco hasta la raíz.', 'Un baño pensado para el tipo de piel y de pelo, con un secado completo para que la humedad no se quede atrapada en el manto.', ['Baño', 'Secado', 'Cepillado de acabado']],
  ['corte-de-pelo', 'Corte de pelo', 'corte', '1719464454959-9cf304ef4774', 'El largo y la forma que mejor le quedan.', 'Corte a tijera o a máquina según la raza, el estado del pelo y lo cómodo que quieras que esté en casa.', ['Revisión del pelaje', 'Corte acordado contigo', 'Acabado a tijera']],
  ['cepillado', 'Cepillado', 'pelaje', '1675430426271-d74b542f21e4', 'Adiós a los nudos, sin tirones.', 'Desenredamos por capas para soltar el pelo muerto y devolverle movimiento al manto.', ['Desenredado', 'Retiro de pelo suelto']],
  ['deslanado', 'Deslanado', 'pelaje', '1760596687383-887f0eeae71b', 'Menos pelo en casa, más aire en su piel.', 'Retira el subpelo que ya se soltó en razas de doble capa, sin cortar el manto que las protege.', ['Retiro de subpelo', 'Cepillado de acabado']],
  ['hidratacion-del-pelaje', 'Hidratación del pelaje', 'pelaje', '1581887936036-3f4f7f0b6679', 'Suavidad para pelajes secos o maltratados.', 'Un tratamiento acondicionador para mantos resecos, ásperos o que se enredan con facilidad.', ['Tratamiento acondicionador', 'Enjuague y secado']],
  ['corte-de-unas', 'Corte de uñas', 'higiene', '1656232501419-fa32ccdd911e', 'Pisadas cómodas y sin enganches.', 'Uñas al largo adecuado para que camine con comodidad. Vamos poco a poco si se pone nervioso.', ['Corte', 'Limado de bordes']],
  ['limpieza-de-oidos', 'Limpieza de oídos', 'higiene', '1516380950779-ab474a2a3bb8', 'Higiene suave en una zona delicada.', 'Limpieza externa del oído. Si notamos algo fuera de lo normal, te lo contamos para que lo revise el área veterinaria.', ['Limpieza externa', 'Aviso si algo llama la atención']],
  ['segun-raza-y-pelaje', 'Especial según raza y pelaje', 'corte', '1625277743460-43716b93507a', 'Un plan a la medida de su manto.', 'Rizado, largo, corto o de doble capa: cada pelaje pide un trabajo distinto. Cuéntanos cómo es tu mascota y definimos qué necesita.', ['Valoración del pelaje', 'Plan de cuidado acordado contigo']],
]
const veterinaria: Base[] = [
  ['consulta-veterinaria', 'Consulta veterinaria', 'atencion', '1770836037793-95bdbf190f71', 'Cuando algo te preocupa o quieres una opinión.', 'Un espacio para revisar a tu mascota, escuchar lo que has notado en casa y explicarte los siguientes pasos.', []],
  ['revision-general', 'Revisión general', 'atencion', '1630438994394-3deff7a591bf', 'Un chequeo para saber cómo está.', 'Revisión de rutina para conocer su estado y resolver dudas sobre su cuidado diario.', []],
  ['atencion-preventiva', 'Atención preventiva', 'prevencion', '1628009368231-7bb7cfcb0def', 'Adelantarse siempre es más fácil.', 'Orientación sobre hábitos, alimentación y cuidados según su edad y su estilo de vida.', []],
  ['vacunacion', 'Vacunación', 'prevencion', '1770836037275-38b44e4b101f', 'Protección al día, según su edad.', 'Revisamos su esquema y te indicamos qué corresponde y cuándo.', []],
  ['desparasitacion', 'Desparasitación', 'prevencion', '1596272875729-ed2ff7d6d9c5', 'Control interno y externo.', 'El tratamiento se define según su peso, su edad y el lugar donde vive.', []],
  ['seguimiento-de-salud', 'Seguimiento de salud', 'atencion', '1654895716780-b4664497420d', 'Acompañamiento después de la consulta.', 'Una visita para ver cómo evoluciona y ajustar lo que haga falta.', []],
]
const servicios = (lista: Base[], area: 'grooming' | 'veterinaria'): Servicio[] =>
  lista.map(([slug, nombre, categoriaId, foto, resumen, detalle, incluye, paquete], orden) => ({
    id: slug, slug, area, categoriaId, nombre, resumen, detalle, incluye, imagen: u(foto),
    duracion: null, precio: null, precioDesde: false, paquete: !!paquete, activo: true, orden,
  }))

const dia = (abierto: boolean) => ({ abierto, tramos: [{ desde: '08:00', hasta: '17:00' }] })
const muestra = (id: string, foto: string, titulo: string, categoriaId: string) => ({
  id, titulo, descripcion: '', categoriaId, imagen: u(foto), antes: '', publicada: true, muestra: true,
})

export const SEMILLA: Datos = {
  version: 1,
  categorias: [
    { id: 'paquetes', area: 'grooming', nombre: 'Paquetes' },
    { id: 'higiene', area: 'grooming', nombre: 'Higiene' },
    { id: 'corte', area: 'grooming', nombre: 'Corte y estilo' },
    { id: 'pelaje', area: 'grooming', nombre: 'Cuidado del pelaje' },
    { id: 'atencion', area: 'veterinaria', nombre: 'Atención' },
    { id: 'prevencion', area: 'veterinaria', nombre: 'Prevención' },
  ],
  servicios: [...servicios(grooming, 'grooming'), ...servicios(veterinaria, 'veterinaria')],
  clientes: [], mascotas: [], citas: [],
  categoriasGaleria: [
    { id: 'antes-despues', nombre: 'Antes y después' },
    { id: 'cortes', nombre: 'Cortes' },
    { id: 'banos', nombre: 'Baños' },
    { id: 'detalles', nombre: 'Detalles' },
  ],
  fotos: [
    muestra('m1', '1652342516868-50eac8c9af0d', 'Caniche con corte redondeado', 'cortes'),
    muestra('m2', '1611173622933-91942d394b04', 'Pomerania después del baño', 'banos'),
    muestra('m3', '1667581207771-3ec800b19baf', 'Caniche negro', 'cortes'),
    muestra('m4', '1675430426271-d74b542f21e4', 'Cepillado de acabado', 'detalles'),
    muestra('m5', '1513189643435-49f97650b367', 'Caniche toy', 'cortes'),
    muestra('m6', '1583534778255-5d67d3dcf95d', 'Salchicha en la bañera', 'banos'),
    muestra('m7', '1625277743460-43716b93507a', 'Trabajo en la mesa de grooming', 'detalles'),
    muestra('m8', '1709777571247-39ad71a2d86e', 'Shih tzu con pañuelo', 'cortes'),
  ],
  ajustes: {
    nombre: 'Veterinaria',
    descripcion: 'Grooming y atención veterinaria para perros y gatos.',
    logo: '',
    hero: {
      escrita: 'Belleza, salud y amor',
      fuerte: 'en un solo lugar',
      texto: 'En nuestra veterinaria y grooming cuidamos a tu mascota con profesionalismo, cariño y los mejores servicios.',
    },
    fundadora: {
      etiqueta: 'Conoce a nuestra fundadora',
      titular: 'Una pasión por el bienestar animal',
      nombre: '',
      cargo: 'Fundadora y directora',
      texto: 'Detrás de nuestra veterinaria existe una pasión por brindar atención, cuidado y bienestar a cada mascota, creando un espacio donde los animales y sus familias se sientan en confianza.',
      foto: '', recorte: false,
    },
    nosotros: {
      historia: '',
      mision: 'Cuidar la higiene, la estética y la salud de cada mascota en un solo lugar, con un trato cercano para ella y para su familia.',
      filosofia: 'Primero la calma. Una mascota tranquila se deja cuidar mejor, así que el ritmo lo marca ella.',
      valores: [
        { titulo: 'Paciencia', texto: 'Cada mascota necesita su propio tiempo.' },
        { titulo: 'Higiene', texto: 'Un espacio limpio es parte del cuidado.' },
        { titulo: 'Claridad', texto: 'Te explicamos qué haremos antes de empezar.' },
      ],
      equipo: [],
    },
    contacto: { whatsapp: '', telefono: '', correo: '', direccion: '', ciudad: '' },
    redes: { instagram: '', facebook: '', tiktok: '' },
    horario: { publicado: false, dias: [dia(false), dia(true), dia(true), dia(true), dia(true), dia(true), dia(true)] },
    citas: { activas: true, simultaneas: 1, intervalo: 30, antelacionHoras: 2, diasMaximo: 60, duracionBase: 60, cierres: [] },
    moneda: 'C$', zona: 'America/Managua',
  },
}
