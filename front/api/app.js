import cors from 'cors'
import express from 'express'
import crypto from 'node:crypto'
import path from 'node:path'
import multer from 'multer'
import { borrarFoto, enFila, guardarCatalogo, guardarFoto, leerCatalogo, leerFoto } from './almacen.js'

const LINEAS = new Set([
  'accesorios',
  'busos',
  'camisetas',
  'gorras',
  'relojes',
  'tenis-nike',
  'zapatos-dama',
  'zapatos-hombre',
])

function lineaDe(valor, marca = '') {
  const id = String(valor || '').trim()
  if (LINEAS.has(id)) return id
  if (id === 'sneakers' && /nike|jordan/i.test(marca)) return 'tenis-nike'
  if (id === 'sneakers' || id === 'originales') return 'zapatos-hombre'
  return 'accesorios'
}

function fotosDe(producto) {
  if (Array.isArray(producto?.imagenes) && producto.imagenes.length) return producto.imagenes.filter(Boolean)
  return producto?.imagen ? [producto.imagen] : []
}

function leerJson(valor) {
  if (!valor) return []
  try {
    const leido = JSON.parse(valor)
    return Array.isArray(leido) ? leido : []
  } catch {
    return []
  }
}

function numero(valor) {
  if (valor === '' || valor === undefined || valor === null || valor === 'null') return null
  const convertido = Number(valor)
  return Number.isFinite(convertido) ? convertido : null
}

function slugDe(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function unidadesDe(valor) {
  if (valor === '' || valor === null || valor === undefined) return null
  const cantidad = Math.floor(Number(valor))
  return Number.isFinite(cantidad) ? Math.max(0, cantidad) : null
}

function inventarioDe(cuerpo) {
  let lista = []
  if (cuerpo.inventario) {
    try {
      const leido = JSON.parse(cuerpo.inventario)
      if (Array.isArray(leido)) lista = leido
    } catch {
      lista = []
    }
  }
  if (!lista.length) {
    lista = String(cuerpo.tallas || '')
      .split(/[,\s]+/)
      .filter(Boolean)
      .map((talla) => ({ talla, unidades: '' }))
  }
  const vistas = new Set()
  return lista
    .map((item) => ({
      talla: String(item?.talla ?? item).trim(),
      unidades: unidadesDe(item?.unidades),
    }))
    .filter((item) => {
      if (!item.talla || vistas.has(item.talla)) return false
      vistas.add(item.talla)
      return true
    })
}

function nombreFoto(url) {
  const parte = decodeURIComponent(String(url || '').split('?')[0].split('/').pop() || '')
  return /^[a-zA-Z0-9._-]+$/.test(parte) ? parte : ''
}

function publicar(producto) {
  const imagenes = fotosDe(producto).map((url) => {
    const nombre = nombreFoto(url)
    return nombre ? `/api/fotos/${nombre}` : url
  })
  return { ...producto, imagenes, imagen: imagenes[0] || null }
}

function armar(cuerpo, slug, imagenes, fecha) {
  const inventario = inventarioDe(cuerpo)
  const fotos = (imagenes || []).filter(Boolean).slice(0, 12)
  return {
    slug,
    nombre: String(cuerpo.nombre || '').trim(),
    colorway: String(cuerpo.colorway || '').trim(),
    marca: String(cuerpo.marca || '').trim(),
    linea: lineaDe(cuerpo.linea, cuerpo.marca),
    precio: numero(cuerpo.precio),
    precioAntes: numero(cuerpo.precioAntes),
    tallas: inventario.map((item) => item.talla),
    inventario,
    fecha: fecha || new Date().toISOString().slice(0, 10),
    imagen: fotos[0] || null,
    imagenes: fotos,
    descripcion: String(cuerpo.descripcion || '').trim(),
  }
}

function tokenDe(email) {
  const cuerpo = Buffer.from(JSON.stringify({
    email,
    exp: Date.now() + 12 * 60 * 60 * 1000,
  })).toString('base64url')
  const firma = crypto.createHmac('sha256', process.env.ADMIN_PASSWORD).update(cuerpo).digest('base64url')
  return `${cuerpo}.${firma}`
}

function tokenValido(token) {
  const clave = process.env.ADMIN_PASSWORD || ''
  const [cuerpo, firma] = String(token || '').split('.')
  if (!cuerpo || !firma || !clave) return false
  const esperada = crypto.createHmac('sha256', clave).update(cuerpo).digest('base64url')
  const una = Buffer.from(firma)
  const otra = Buffer.from(esperada)
  if (una.length !== otra.length || !crypto.timingSafeEqual(una, otra)) return false
  try {
    const datos = JSON.parse(Buffer.from(cuerpo, 'base64url').toString())
    return datos.exp > Date.now()
  } catch {
    return false
  }
}

function exigirAdmin(req, res, next) {
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  if (!tokenValido(token)) {
    res.status(401).json({ error: 'Inicia sesión' })
    return
  }
  next()
}

const subirFotos = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 12 },
  fileFilter: (_req, archivo, listo) => {
    if (!archivo.mimetype.startsWith('image/')) {
      listo(new Error('El archivo tiene que ser una imagen'))
      return
    }
    listo(null, true)
  },
})

async function subirNuevas(archivos) {
  const urls = []
  for (const archivo of archivos || []) {
    const extension = path.extname(archivo.originalname).toLowerCase() || '.jpg'
    const nombre = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${extension}`
    urls.push(await guardarFoto(archivo.buffer, nombre, archivo.mimetype))
  }
  return urls
}

async function imagenesDe(anterior, cuerpo, archivos) {
  const actuales = fotosDe(anterior)
  const quitar = new Set(leerJson(cuerpo.quitarFotos).map(String))
  if (cuerpo.quitarImagen === '1') actuales.forEach((ruta) => quitar.add(ruta))
  for (const ruta of quitar) {
    if (actuales.includes(ruta)) await borrarFoto(ruta)
  }
  const quedan = actuales.filter((ruta) => !quitar.has(ruta))
  const nuevas = await subirNuevas(archivos)
  const plan = leerJson(cuerpo.ordenFotos)
  if (!plan.length) return [...quedan, ...nuevas].slice(0, 12)
  const usadas = new Set()
  const resultado = []
  for (const paso of plan) {
    const marca = String(paso)
    if (marca.startsWith('nueva:')) {
      const indice = Number(marca.slice(6))
      if (nuevas[indice]) {
        resultado.push(nuevas[indice])
        usadas.add(indice)
      }
      continue
    }
    if (quedan.includes(marca) && !resultado.includes(marca)) resultado.push(marca)
  }
  for (const ruta of quedan) {
    if (!resultado.includes(ruta)) resultado.push(ruta)
  }
  nuevas.forEach((ruta, indice) => {
    if (!usadas.has(indice)) resultado.push(ruta)
  })
  const finales = resultado.slice(0, 12)
  for (const ruta of resultado.slice(12)) await borrarFoto(ruta)
  return finales
}

function ordenar(lista) {
  return [...lista].sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)))
}

export const app = express()
app.use(cors())
app.use(express.json())

app.get('/api/fotos/:nombre', async (req, res) => {
  const nombre = nombreFoto(req.params.nombre)
  if (!nombre) {
    res.status(404).end()
    return
  }
  try {
    const salida = await leerFoto(nombre)
    const cuerpo = Buffer.from(await salida.Body.transformToByteArray())
    res.setHeader('Content-Type', salida.ContentType || 'image/jpeg')
    res.setHeader('Cache-Control', 'public, max-age=86400')
    res.setHeader('Content-Length', cuerpo.length)
    res.end(cuerpo)
  } catch {
    res.status(404).end()
  }
})

app.get('/api/productos', async (_req, res) => {
  try {
    res.json(ordenar(await leerCatalogo()).map(publicar))
  } catch {
    res.status(500).json({ error: 'No se pudo leer el catálogo' })
  }
})

app.get('/api/productos/:slug', async (req, res) => {
  try {
    const producto = (await leerCatalogo()).find((item) => item.slug === req.params.slug)
    if (!producto) {
      res.status(404).json({ error: 'Ese producto no está' })
      return
    }
    res.json(publicar(producto))
  } catch {
    res.status(500).json({ error: 'No se pudo leer el catálogo' })
  }
})

app.post('/api/admin/login', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase()
  const password = String(req.body?.password || '')
  const esperado = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  const clave = String(process.env.ADMIN_PASSWORD || '')
  if (!esperado || !clave || email !== esperado || password !== clave) {
    res.status(401).json({ error: 'Credenciales inválidas' })
    return
  }
  res.json({ token: tokenDe(email), email })
})

app.post('/api/productos', exigirAdmin, subirFotos.array('imagenes', 12), async (req, res) => {
  if (!String(req.body.nombre || '').trim()) {
    res.status(400).json({ error: 'El nombre es obligatorio' })
    return
  }
  try {
    const producto = await enFila(async () => {
      const lista = await leerCatalogo()
      const base = slugDe(`${req.body.linea || 'pieza'}-${req.body.nombre}-${req.body.colorway || ''}`)
      let slug = base || `pieza-${Date.now()}`
      if (lista.some((item) => item.slug === slug)) slug = `${slug}-${Date.now()}`
      const creado = armar(req.body, slug, await imagenesDe(null, req.body, req.files))
      lista.push(creado)
      await guardarCatalogo(lista)
      return creado
    })
    res.status(201).json(publicar(producto))
  } catch (error) {
    res.status(500).json({ error: error.message || 'No se pudo guardar' })
  }
})

app.put('/api/productos/:slug', exigirAdmin, subirFotos.array('imagenes', 12), async (req, res) => {
  if (!String(req.body.nombre || '').trim()) {
    res.status(400).json({ error: 'El nombre es obligatorio' })
    return
  }
  try {
    const producto = await enFila(async () => {
      const lista = await leerCatalogo()
      const indice = lista.findIndex((item) => item.slug === req.params.slug)
      if (indice < 0) {
        const error = new Error('Ese producto no está')
        error.estado = 404
        throw error
      }
      const anterior = lista[indice]
      lista[indice] = armar(req.body, anterior.slug, await imagenesDe(anterior, req.body, req.files), anterior.fecha)
      await guardarCatalogo(lista)
      return lista[indice]
    })
    res.json(publicar(producto))
  } catch (error) {
    res.status(error.estado || 500).json({ error: error.message || 'No se pudo guardar' })
  }
})

app.delete('/api/productos/:slug', exigirAdmin, async (req, res) => {
  try {
    await enFila(async () => {
      const lista = await leerCatalogo()
      const indice = lista.findIndex((item) => item.slug === req.params.slug)
      if (indice < 0) {
        const error = new Error('Ese producto no está')
        error.estado = 404
        throw error
      }
      for (const foto of fotosDe(lista[indice])) await borrarFoto(foto)
      lista.splice(indice, 1)
      await guardarCatalogo(lista)
    })
    res.status(204).end()
  } catch (error) {
    res.status(error.estado || 500).json({ error: error.message || 'No se pudo guardar' })
  }
})

app.use((error, _req, res, _next) => {
  res.status(400).json({ error: error.message || 'No se pudo guardar' })
})
