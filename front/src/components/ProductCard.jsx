import { useState } from 'react'
import { Link } from 'react-router-dom'
import { agregarAlCarrito } from '../lib/carrito'
import { fotosDe, nombreLinea } from '../lib/lineas'
import { formatoPrecio, porcentajeDescuento } from '../lib/tienda'

function opcionesDe(producto) {
  const lista = producto.inventario?.length
    ? producto.inventario
    : (producto.tallas || []).map((talla) => ({ talla, unidades: null }))
  return lista.filter((item) => item.talla && item.unidades !== 0)
}

export default function ProductCard({ producto }) {
  const descuento = porcentajeDescuento(producto.precio, producto.precioAntes)
  const foto = fotosDe(producto)[0]
  const opciones = opcionesDe(producto)
  const [talla, setTalla] = useState(opciones.length === 1 ? opciones[0].talla : '')
  const [aviso, setAviso] = useState(false)
  const elegida = opciones.find((item) => item.talla === talla)

  function meter() {
    if (!talla) {
      setAviso(true)
      return
    }
    agregarAlCarrito(producto, talla, elegida?.unidades ?? null)
    setAviso(false)
  }

  return (
    <article className="ficha group border border-line-light bg-paper text-ink">
      <Link to={`/producto/${producto.slug}`} className="block">
        <div className="relative aspect-square bg-[#ecece8]">
          {foto ? (
            <img
              src={foto}
              alt={`${producto.nombre} ${producto.colorway}`}
              className="h-full w-full object-contain p-4 transition duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="grid h-full place-items-center">
              <span className="mono text-graphite">Sin foto</span>
            </div>
          )}
          {descuento && <span className="mono absolute top-3 right-3 bg-ink px-2 py-1 text-paper">−{descuento}%</span>}
        </div>
        <div className="space-y-2 border-t border-line-light p-4">
          <p className="mono text-graphite">{nombreLinea(producto.linea)}</p>
          <h3 className="x text-2xl">{producto.nombre}</h3>
          {producto.colorway ? <p className="text-sm text-graphite">{producto.colorway}</p> : null}
          <p className="flex items-baseline gap-2">
            {producto.precio ? (
              <>
                <span className="font-semibold">{formatoPrecio(producto.precio)}</span>
                {producto.precioAntes && (
                  <span className="text-sm text-stamp line-through decoration-2">{formatoPrecio(producto.precioAntes)}</span>
                )}
              </>
            ) : (
              <span className="mono text-graphite">Por confirmar</span>
            )}
          </p>
        </div>
      </Link>
      <div className="grid gap-2 px-4 pb-4">
        {opciones.length > 1 && (
          <div className="ficha-tallas" role="group" aria-label="Talla">
            {opciones.map((item) => (
              <button
                key={item.talla}
                type="button"
                aria-pressed={talla === item.talla}
                className={`ficha-talla${talla === item.talla ? ' activa' : ''}`}
                onClick={() => {
                  setTalla(item.talla)
                  setAviso(false)
                }}
              >
                {item.talla}
              </button>
            ))}
          </div>
        )}
        {aviso && <p className="ficha-aviso">Elige la talla para agregarla.</p>}
        <button type="button" className="btn btn-carrito w-full" onClick={meter}>
          Agregar al carrito
        </button>
      </div>
    </article>
  )
}
