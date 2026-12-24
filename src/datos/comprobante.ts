import { encode } from 'uqr'
import { ahora, fechaLarga, horaCorta } from './agenda'
import type { Cita, EstadoCita } from './tipos'

const SITUACION: Record<EstadoCita, string> = {
  pendiente: 'Solicitud pendiente de aprobación', confirmada: 'Cita confirmada', completada: 'Cita completada', rechazada: 'Solicitud rechazada', cancelada: 'Cita cancelada',
}
export interface DatosComprobante {
  codigo: string; cliente: string; telefono: string; mascota: string; especie: string
  servicio: string; fecha: string; hora: string; situacion: string; observaciones: string; emitido: string
}
export function datosComprobante(c: Cita, dueno: { nombre: string; telefono: string }, mascota: { nombre: string; especie: string; raza: string }, zona: string): DatosComprobante {
  const hoy = ahora(zona).fecha
  return {
    codigo: c.codigo, cliente: dueno.nombre.trim(), telefono: dueno.telefono.trim(), mascota: mascota.nombre.trim(),
    especie: [mascota.especie, mascota.raza.trim()].filter(Boolean).join(' · '), servicio: c.servicio,
    fecha: `${fechaLarga(c.fecha)} de ${c.fecha.slice(0, 4)}`, hora: horaCorta(c.hora),
    situacion: SITUACION[c.estado], observaciones: c.observaciones, emitido: hoy.split('-').reverse().join('/'),
  }
}

export function qr(codigo: string) {
  const { data, size } = encode(codigo, { ecc: 'M', border: 0 })
  const tramos: { x: number; y: number; ancho: number }[] = []
  data.forEach((fila, y) => {
    for (let x = 0; x < size; x++) {
      if (!fila[x]) continue
      const inicio = x
      while (x < size && fila[x]) x++
      tramos.push({ x: inicio, y, ancho: x - inicio })
    }
  })
  return { size, tramos }
}

const RECUADRO = { x: 184.2, y: 372.8, lado: 79.7 }

const archivo = async (ruta: string) => {
  const r = await fetch(ruta)
  if (!r.ok) throw new Error(`No se pudo cargar ${ruta}`)
  return r.arrayBuffer()
}

export async function crearComprobante(v: DatosComprobante): Promise<Blob> {
  const [{ PDFDocument, PDFName, rgb }, { default: fontkit }, plantilla, letra] = await Promise.all([
    import('pdf-lib'), import('@pdf-lib/fontkit'), archivo('/comprobante.pdf'), archivo('/fonts/montserrat-semibold.ttf'),
  ])
  const pdf = await PDFDocument.load(plantilla)
  pdf.registerFontkit(fontkit)
  const fuente = await pdf.embedFont(letra, { subset: true })
  const conocidas = new Set(fuente.getCharacterSet())
  const limpiar = (t: string) => [...t.replace(/\s+/g, ' ')].filter((x) => conocidas.has(x.codePointAt(0)!)).join('').trim()
  const pagina = pdf.getPage(0)
  const color = rgb(34 / 255, 53 / 255, 45 / 255)
  const caja = (campo: string) => pdf.getForm().getTextField(campo).acroField.getWidgets()[0].getRectangle()
  const cabe = (t: string, tam: number, ancho: number) => fuente.widthOfTextAtSize(t, tam) <= ancho
  const recortar = (t: string, tam: number, ancho: number) => {
    if (cabe(t, tam, ancho)) return t
    while (t && !cabe(`${t}…`, tam, ancho)) t = t.slice(0, -1)
    return `${t.trimEnd()}…`
  }

  const linea = (campo: string, texto: string, tam: number, minimo: number, base?: number) => {
    const c = caja(campo), ancho = c.width - 6
    let t = limpiar(texto)
    while (tam > minimo && !cabe(t, tam, ancho)) tam -= 0.25
    t = recortar(t, tam, ancho)
    pagina.drawText(t, { x: campo === 'codigo' ? c.x + (c.width - fuente.widthOfTextAtSize(t, tam)) / 2 : c.x + 3, y: c.y + (base ?? (c.height - tam * 0.7) / 2), size: tam, font: fuente, color })
  }
  linea('codigo', v.codigo, 16, 10)
  for (const k of ['cliente', 'telefono', 'mascota', 'especie', 'servicio', 'fecha', 'hora'] as const) linea(k, v[k], 8.5, 5.5, 0.4)
  linea('emitido', v.emitido, 6.4, 5)

  pagina.drawRectangle({ x: RECUADRO.x + 2, y: RECUADRO.y + 2, width: RECUADRO.lado - 4, height: RECUADRO.lado - 4, color: rgb(1, 1, 1) })
  const { size, tramos } = qr(v.codigo), modulo = 58 / size
  const qx = RECUADRO.x + (RECUADRO.lado - 58) / 2, qy = RECUADRO.y + RECUADRO.lado - 7
  for (const t of tramos) pagina.drawRectangle({ x: qx + t.x * modulo, y: qy - (t.y + 1) * modulo, width: t.ancho * modulo, height: modulo + 0.03, color })
  const rotulo = 'Escanear en caja'
  pagina.drawText(rotulo, { x: RECUADRO.x + (RECUADRO.lado - fuente.widthOfTextAtSize(rotulo, 6)) / 2, y: RECUADRO.y + 5.5, size: 6, font: fuente, color })

  const n = caja('notas'), ancho = n.width - 12
  const partir = (t: string, tam: number) => {
    const filas: string[] = []
    let fila = ''
    for (const palabra of t.split(' ')) {
      const junta = fila ? `${fila} ${palabra}` : palabra
      if (fila && !cabe(junta, tam, ancho)) { filas.push(fila); fila = palabra } else fila = junta
    }
    return fila ? [...filas, fila] : filas
  }
  const texto = limpiar(v.observaciones)
  let tam = 7.5, filas: string[] = [], maximo = 0
  for (; tam >= 5.5; tam -= 0.5) {
    filas = [`${v.situacion}.`, ...partir(texto, tam)]
    maximo = Math.floor((n.height - 6) / (tam * 1.3))
    if (filas.length <= maximo) break
  }
  tam = Math.max(tam, 5.5)
  if (filas.length > maximo) filas = [...filas.slice(0, maximo - 1), recortar(filas.slice(maximo - 1).join(' '), tam, ancho)]
  filas.forEach((f, i) => pagina.drawText(recortar(f, tam, ancho), { x: n.x + 6, y: n.y + n.height - 4 - tam - i * tam * 1.3, size: tam, font: fuente, color }))

  pagina.node.delete(PDFName.of('Annots'))
  pdf.catalog.delete(PDFName.of('AcroForm'))
  pdf.setTitle(`Comprobante de cita ${v.codigo}`)
  return new Blob([(await pdf.save()) as BlobPart], { type: 'application/pdf' })
}
