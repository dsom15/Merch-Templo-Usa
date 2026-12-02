import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { abrirCarrito } from '../lib/carrito'

export default function Carrito() {
  useEffect(() => {
    abrirCarrito()
  }, [])

  return <Navigate to="/catalogo" replace />
}
