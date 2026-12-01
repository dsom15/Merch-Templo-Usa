import { Link } from 'react-router-dom'
import { fotosDe, nombreLinea } from '../lib/lineas'
import { formatoPrecio, porcentajeDescuento } from '../lib/tienda'

export default function ProductCard({ producto }) {
  const descuento = porcentajeDescuento(producto.precio, producto.precioAntes)
  const foto = fotosDe(producto)[0]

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
          <p className="text-sm text-graphite">{producto.colorway}</p>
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
      <div className="px-4 pb-4">
        <Link to={`/producto/${producto.slug}`} className="btn btn-pedido w-full">
          Hacer pedido
        </Link>
      </div>
    </article>
  )
}
