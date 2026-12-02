import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3'
import { clienteR2, configuracionR2 } from './r2.js'

let cola = Promise.resolve()

export function enFila(trabajo) {
  const actual = cola.then(trabajo, trabajo)
  cola = actual.then(() => {}, () => {})
  return actual
}

function listo() {
  const config = configuracionR2()
  if (config.faltan.length) throw new Error('Falta la configuración de R2')
  return config
}

export async function leerFoto(nombre) {
  const config = listo()
  if (!/^[a-zA-Z0-9._-]+$/.test(nombre)) throw new Error('Foto inválida')
  return clienteR2(config).send(new GetObjectCommand({
    Bucket: config.bucket,
    Key: `fotos/${nombre}`,
  }))
}

export async function leerCatalogo() {
  const config = listo()
  const salida = await clienteR2(config).send(new GetObjectCommand({
    Bucket: config.bucket,
    Key: 'catalogo.json',
  }))
  return JSON.parse(await salida.Body.transformToString())
}

export async function guardarCatalogo(lista) {
  const config = listo()
  const cuerpo = Buffer.from(JSON.stringify(lista))
  await clienteR2(config).send(new PutObjectCommand({
    Bucket: config.bucket,
    Key: 'catalogo.json',
    Body: cuerpo,
    ContentLength: cuerpo.length,
    ContentType: 'application/json',
    CacheControl: 'public, max-age=30',
  }))
}

export async function guardarFoto(buffer, nombre, tipo, carpeta = 'fotos') {
  const config = listo()
  const clave = `${carpeta}/${nombre}`
  await clienteR2(config).send(new PutObjectCommand({
    Bucket: config.bucket,
    Key: clave,
    Body: buffer,
    ContentLength: buffer.length,
    ContentType: tipo || 'application/octet-stream',
    CacheControl: 'public, max-age=86400',
  }))
  return `${config.publico}/${clave}`
}

export async function borrarFoto(url) {
  const config = configuracionR2()
  if (config.faltan.length || !url?.startsWith(`${config.publico}/`)) return
  const clave = decodeURIComponent(url.slice(config.publico.length + 1))
  if (!clave.startsWith('fotos/') && !clave.startsWith('uploads/')) return
  await clienteR2(config).send(new DeleteObjectCommand({
    Bucket: config.bucket,
    Key: clave,
  }))
}
