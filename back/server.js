import cors from 'cors'
import express from 'express'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import multer from 'multer'

const raiz = path.dirname(fileURLToPath(import.meta.url))
const archivoDatos = path.join(raiz, 'data', 'productos.json')
const carpetaFotos = path.join(raiz, 'uploads')

fs.mkdirSync(carpetaFotos, { recursive: true })

function cargarEnv() {
  const ruta = path.join(raiz, '.env')
  if (!fs.existsSync(ruta)) return
  for (const linea of fs.readFileSync(ruta, 'utf8').split('\n')) {
    const limpio = linea.trim()
    if (!limpio || limpio.startsWith('#')) continue
    const corte = limpio.indexOf('=')
    if (corte < 0) continue
    const clave = limpio.slice(0, corte).trim()
    if (!process.env[clave]) process.env[clave] = limpio.slice(corte + 1).trim()
  }
}

cargarEnv()

const sesiones = new Set()

function exigirAdmin(req, res, next) {
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  if (!sesiones.has(token)) {
    res.status(401).json({ error: 'Inicia sesión' })
    return
  }
  next()
}

function leer() {
  return JSON.parse(fs.readFileSync(archivoDatos, 'utf8'))
}

function guardar(lista) {
  fs.writeFileSync(archivoDatos, JSON.stringify(lista, null, 2))
}

function borrarFoto(rutaPublica) {
  if (!rutaPublica?.startsWith('/uploads/')) return
  fs.rmSync(path.join(raiz, rutaPublica), { force: true })
}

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

function limpiarArchivos(archivos) {
  for (const archivo of archivos || []) fs.rmSync(archivo.path, { force: true })
}

function imagenesDe(anterior, cuerpo, archivos) {
  const actuales = fotosDe(anterior)
  const quitar = new Set(leerJson(cuerpo.quitarFotos).map(String))
  if (cuerpo.quitarImagen === '1') actuales.forEach((ruta) => quitar.add(ruta))
  for (const ruta of quitar) {
    if (actuales.includes(ruta)) borrarFoto(ruta)
  }
  const quedan = actuales.filter((ruta) => !quitar.has(ruta))
  const nuevas = (archivos || []).map((archivo) => `/uploads/${archivo.filename}`)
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
  resultado.slice(12).forEach(borrarFoto)
  return finales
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

const subirFotos = multer({
  storage: multer.diskStorage({
    destination: carpetaFotos,
    filename: (_req, archivo, listo) => {
      const extension = path.extname(archivo.originalname).toLowerCase() || '.jpg'
      listo(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${extension}`)
    },
  }),
  limits: { fileSize: 8 * 1024 * 1024, files: 12 },
  fileFilter: (_req, archivo, listo) => {
    if (!archivo.mimetype.startsWith('image/')) {
      listo(new Error('El archivo tiene que ser una imagen'))
      return
    }
    listo(null, true)
  },
})

const app = express()
app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(carpetaFotos))

function publicar(producto) {
  const imagenes = fotosDe(producto)
  return { ...producto, imagenes, imagen: imagenes[0] || producto.imagen || null }
}

app.get('/api/productos', (_req, res) => {
  const lista = leer().sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)))
  res.json(lista.map(publicar))
})

app.get('/api/productos/:slug', (req, res) => {
  const producto = leer().find((item) => item.slug === req.params.slug)
  if (!producto) {
    res.status(404).json({ error: 'Ese producto no está' })
    return
  }
  res.json(publicar(producto))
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
  const token = crypto.randomBytes(24).toString('hex')
  sesiones.add(token)
  res.json({ token, email })
})

app.post('/api/productos', exigirAdmin, subirFotos.array('imagenes', 12), (req, res) => {
  if (!String(req.body.nombre || '').trim()) {
    limpiarArchivos(req.files)
    res.status(400).json({ error: 'El nombre es obligatorio' })
    return
  }
  const lista = leer()
  const base = slugDe(`${req.body.linea || 'pieza'}-${req.body.nombre}-${req.body.colorway || ''}`)
  let slug = base || `pieza-${Date.now()}`
  if (lista.some((item) => item.slug === slug)) slug = `${slug}-${Date.now()}`
  const producto = armar(req.body, slug, imagenesDe(null, req.body, req.files))
  lista.push(producto)
  guardar(lista)
  res.status(201).json(publicar(producto))
})

app.put('/api/productos/:slug', exigirAdmin, subirFotos.array('imagenes', 12), (req, res) => {
  const lista = leer()
  const indice = lista.findIndex((item) => item.slug === req.params.slug)
  if (indice < 0) {
    limpiarArchivos(req.files)
    res.status(404).json({ error: 'Ese producto no está' })
    return
  }
  if (!String(req.body.nombre || '').trim()) {
    limpiarArchivos(req.files)
    res.status(400).json({ error: 'El nombre es obligatorio' })
    return
  }
  const anterior = lista[indice]
  lista[indice] = armar(req.body, anterior.slug, imagenesDe(anterior, req.body, req.files), anterior.fecha)
  guardar(lista)
  res.json(publicar(lista[indice]))
})

app.delete('/api/productos/:slug', exigirAdmin, (req, res) => {
  const lista = leer()
  const indice = lista.findIndex((item) => item.slug === req.params.slug)
  if (indice < 0) {
    res.status(404).json({ error: 'Ese producto no está' })
    return
  }
  fotosDe(lista[indice]).forEach(borrarFoto)
  lista.splice(indice, 1)
  guardar(lista)
  res.status(204).end()
})

app.use((error, _req, res, _next) => {
  res.status(400).json({ error: error.message || 'No se pudo guardar' })
})

const puerto = 3010
app.listen(puerto, '127.0.0.1', () => {
  console.log(`API de Templo USA en http://127.0.0.1:${puerto}`)
})
