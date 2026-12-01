import { useCallback, useEffect, useState } from 'react'

export function useCatalogo() {
  const [productos, setProductos] = useState([])
  const [estado, setEstado] = useState('cargando')

  const recargar = useCallback(async () => {
    try {
      const respuesta = await fetch('/api/productos')
      if (!respuesta.ok) throw new Error('catalogo')
      setProductos(await respuesta.json())
      setEstado('listo')
    } catch {
      setEstado('error')
    }
  }, [])

  useEffect(() => {
    recargar()
  }, [recargar])

  return { productos, estado, recargar }
}

function encabezadoAdmin() {
  const token = localStorage.getItem('themp10-token') || ''
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function leerRespuesta(respuesta) {
  if (respuesta.status === 204) return null
  const datos = await respuesta.json().catch(() => ({}))
  if (respuesta.status === 401) {
    localStorage.removeItem('themp10-token')
    localStorage.removeItem('themp10-correo')
    window.dispatchEvent(new Event('themp10-sesion'))
  }
  if (!respuesta.ok) throw new Error(datos.error || 'No se guardó')
  return datos
}

export async function entrarAdmin(email, password) {
  const respuesta = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const datos = await leerRespuesta(respuesta)
  localStorage.setItem('themp10-token', datos.token)
  localStorage.setItem('themp10-correo', datos.email)
  return datos
}

export function salirAdmin() {
  localStorage.removeItem('themp10-token')
  localStorage.removeItem('themp10-correo')
}

export function correoAdmin() {
  return localStorage.getItem('themp10-correo') || ''
}

export function haySesionAdmin() {
  return Boolean(localStorage.getItem('themp10-token'))
}

export async function guardarProducto(slug, campos, archivos = []) {
  const cuerpo = new FormData()
  for (const [clave, valor] of Object.entries(campos)) {
    cuerpo.append(clave, valor ?? '')
  }
  for (const archivo of archivos) cuerpo.append('imagenes', archivo)
  const respuesta = await fetch(slug ? `/api/productos/${slug}` : '/api/productos', {
    method: slug ? 'PUT' : 'POST',
    headers: encabezadoAdmin(),
    body: cuerpo,
  })
  return leerRespuesta(respuesta)
}

export async function borrarProducto(slug) {
  const respuesta = await fetch(`/api/productos/${slug}`, {
    method: 'DELETE',
    headers: encabezadoAdmin(),
  })
  return leerRespuesta(respuesta)
}
