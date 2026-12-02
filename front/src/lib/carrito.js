import { useSyncExternalStore } from 'react'

const CLAVE = 'themp10-carrito'

function leer() {
  if (typeof localStorage === 'undefined') return []
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE) || '[]')
    return Array.isArray(datos) ? datos : []
  } catch {
    return []
  }
}

let items = leer()
let abierto = false
const oyentes = new Set()

function avisar() {
  oyentes.forEach((oyente) => oyente())
}

function publicar(siguiente) {
  items = siguiente
  localStorage.setItem(CLAVE, JSON.stringify(items))
  avisar()
}

export function abrirCarrito() {
  abierto = true
  avisar()
}

export function cerrarCarrito() {
  abierto = false
  avisar()
}

export function usarCajon() {
  return useSyncExternalStore(suscribir, () => abierto, () => false)
}

export function vaciarCarrito() {
  publicar([])
}

function suscribir(oyente) {
  oyentes.add(oyente)
  return () => oyentes.delete(oyente)
}

function tope(cantidad, unidades) {
  if (unidades === null || unidades === undefined || unidades === '') return cantidad
  return Math.min(cantidad, Math.max(0, Number(unidades)))
}

export function usarCarrito() {
  return useSyncExternalStore(suscribir, () => items, () => items)
}

export function piezasEnCarrito(lista = items) {
  return lista.reduce((suma, item) => suma + item.cantidad, 0)
}

export function leerCarrito() {
  return items
}

export function agregarAlCarrito(producto, talla, unidades) {
  const id = `${producto.slug}::${talla}`
  const foto = Array.isArray(producto.imagenes) && producto.imagenes[0] ? producto.imagenes[0] : producto.imagen || ''
  const existe = items.find((item) => item.id === id)
  const cantidad = tope((existe?.cantidad || 0) + 1, unidades)
  if (cantidad < 1) return
  const entrada = {
    id,
    slug: producto.slug,
    nombre: producto.nombre,
    marca: producto.marca || '',
    colorway: producto.colorway || '',
    talla,
    precio: producto.precio || null,
    imagen: foto,
    unidades: unidades ?? null,
    cantidad,
  }
  publicar(existe ? items.map((item) => (item.id === id ? entrada : item)) : [...items, entrada])
  abrirCarrito()
}

export function asegurarEnCarrito(producto, talla, unidades) {
  const id = `${producto.slug}::${talla}`
  if (items.some((item) => item.id === id)) return
  agregarAlCarrito(producto, talla, unidades)
}

export function cambiarCantidad(id, delta) {
  publicar(
    items
      .map((item) => (item.id === id ? { ...item, cantidad: tope(item.cantidad + delta, item.unidades) } : item))
      .filter((item) => item.cantidad > 0),
  )
}

export function quitarDelCarrito(id) {
  publicar(items.filter((item) => item.id !== id))
}
