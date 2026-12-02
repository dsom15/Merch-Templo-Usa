import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { cambiarCantidad, cerrarCarrito, quitarDelCarrito, usarCajon, usarCarrito, vaciarCarrito } from '../lib/carrito'
import { enlacePedido, formatoPrecio, mensajePedido } from '../lib/tienda'

export default function Cajon() {
  const abierto = usarCajon()
  const items = usarCarrito()
  const total = items.reduce((suma, item) => suma + (item.precio ? item.precio * item.cantidad : 0), 0)
  const piezas = items.reduce((suma, item) => suma + item.cantidad, 0)
  const faltaPrecio = items.some((item) => !item.precio)
  const destino = enlacePedido(mensajePedido(items))

  useEffect(() => {
    if (!abierto) return undefined
    function tecla(evento) {
      if (evento.key === 'Escape') cerrarCarrito()
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [abierto])

  if (!abierto) return null

  return createPortal(
    <div className="carrito-velo" onClick={cerrarCarrito}>
      <aside
        className="carrito-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Carrito"
        onClick={(evento) => evento.stopPropagation()}
      >
        <div className="carrito-cabeza">
          <div>
            <p className="mono text-graphite">Tu pedido</p>
            <h2 className="x text-4xl">Carrito</h2>
          </div>
          <button type="button" className="carrito-cerrar" onClick={cerrarCarrito}>
            Cerrar
          </button>
        </div>

        {items.length === 0 ? (
          <p className="mt-8 text-graphite">Todavía no hay piezas. Elige una talla y agrégala desde el catálogo.</p>
        ) : (
          <ul className="carrito-lista">
            {items.map((item) => (
              <li key={item.id} className="carrito-item">
                {item.imagen ? <img src={item.imagen} alt="" /> : <span className="carrito-foto" />}
                <div>
                  <p className="font-semibold">{item.nombre}</p>
                  <p className="text-sm text-graphite">
                    {[item.marca, item.talla ? `Talla ${item.talla}` : ''].filter(Boolean).join(' · ')}
                    {item.precio ? ` · ${formatoPrecio(item.precio)}` : ' · Por confirmar'}
                  </p>
                  <div className="carrito-cantidad">
                    <button type="button" onClick={() => cambiarCantidad(item.id, -1)} aria-label="Quitar una">
                      −
                    </button>
                    <span>{item.cantidad}</span>
                    <button
                      type="button"
                      onClick={() => cambiarCantidad(item.id, 1)}
                      disabled={item.unidades != null && item.cantidad >= item.unidades}
                      aria-label="Sumar una"
                    >
                      +
                    </button>
                    <button type="button" className="carrito-quitar" onClick={() => quitarDelCarrito(item.id)}>
                      Quitar
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="carrito-pie">
          {items.length > 0 && (
            <p className="flex items-baseline justify-between">
              <span className="mono text-graphite">
                {piezas === 1 ? '1 pieza' : `${piezas} piezas`}
                {faltaPrecio && total ? ' · parcial' : ''}
              </span>
              <span className="x text-3xl">{total ? formatoPrecio(total) : 'Por confirmar'}</span>
            </p>
          )}
          {destino ? (
            <a href={destino} target="_blank" rel="noreferrer" className="btn btn-solido">
              Hacer pedido
            </a>
          ) : (
            <Link to="/catalogo" className="btn btn-solido" onClick={cerrarCarrito}>
              Hacer pedido
            </Link>
          )}
          <button type="button" className="btn btn-linea" onClick={cerrarCarrito}>
            Seguir viendo
          </button>
          {items.length > 0 && (
            <button type="button" className="carrito-vaciar" onClick={vaciarCarrito}>
              Vaciar carrito
            </button>
          )}
          <p className="text-xs leading-5 text-graphite">El pedido se confirma por WhatsApp. El carrito no cobra.</p>
        </div>
      </aside>
    </div>,
    document.body,
  )
}
