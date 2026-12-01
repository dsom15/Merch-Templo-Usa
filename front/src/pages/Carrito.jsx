import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { cambiarCantidad, quitarDelCarrito, usarCarrito } from '../lib/carrito'
import { enlacePedido, formatoPrecio, mensajePedido } from '../lib/tienda'

export default function Carrito() {
  const items = usarCarrito()
  const total = items.reduce((suma, item) => suma + (item.precio ? item.precio * item.cantidad : 0), 0)
  const faltaPrecio = items.some((item) => !item.precio)

  useEffect(() => {
    document.title = 'Carrito — Templo USA'
  }, [])

  return (
    <section className="banda banda-clara banda-corta">
      <div className="interior max-w-3xl">
        <div className="codigo mono">
          <span>
            <b>USA—PD</b>
          </span>
          <span>{items.reduce((suma, item) => suma + item.cantidad, 0)} piezas</span>
        </div>
        <h1 className="x text-4xl">Tu pedido</h1>

        {items.length === 0 ? (
          <div className="mt-10">
            <p className="text-graphite">Todavía no hay piezas en el pedido.</p>
            <Link to="/catalogo" className="btn btn-solido mt-8">
              Seguir comprando
            </Link>
          </div>
        ) : (
          <>
            <ul className="mt-10 border-t border-line-light">
              {items.map((item) => (
                <li key={item.id} className="grid gap-3 border-b border-line-light py-4 sm:grid-cols-[72px_1fr]">
                  <div className="grid h-16 w-16 place-items-center bg-[#ecece8]">
                    {item.imagen ? <img src={item.imagen} alt="" className="h-full w-full object-contain p-1" /> : <span className="mono text-graphite">Sin foto</span>}
                  </div>
                  <div>
                    <p className="x text-xl">{item.nombre}</p>
                    <p className="mt-1 text-sm text-graphite">
                      {[item.marca, item.colorway, item.talla ? `Talla ${item.talla}` : ''].filter(Boolean).join(' · ')}
                    </p>
                    <p className="mt-1 text-sm font-semibold">{item.precio ? formatoPrecio(item.precio) : 'Por confirmar'}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button type="button" className="btn-mini" onClick={() => cambiarCantidad(item.id, -1)} aria-label="Quitar una">
                        −
                      </button>
                      <span className="mono min-w-6 text-center">{item.cantidad}</span>
                      <button
                        type="button"
                        className="btn-mini"
                        onClick={() => cambiarCantidad(item.id, 1)}
                        disabled={item.unidades != null && item.cantidad >= item.unidades}
                        aria-label="Sumar una"
                      >
                        +
                      </button>
                      <button type="button" className="btn-mini" onClick={() => quitarDelCarrito(item.id)}>
                        Quitar
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-6 mb-10">
              <p>
                <span className="mono text-graphite">{faltaPrecio && total ? 'Total parcial' : 'Total'}</span>
                <span className="x mt-1 block text-3xl">{total ? formatoPrecio(total) : 'Por confirmar'}</span>
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href={enlacePedido(mensajePedido(items))} target="_blank" rel="noreferrer" className="btn btn-solido">
                  Hacer pedido
                </a>
                <Link to="/catalogo" className="btn btn-linea">
                  Seguir comprando
                </Link>
              </div>
            </div>
            <p className="mt-4 max-w-xl text-sm text-graphite">
              Se abre WhatsApp con el pedido del carrito. Ahí se confirma talla, precio y envío.
            </p>
          </>
        )}
      </div>
    </section>
  )
}
