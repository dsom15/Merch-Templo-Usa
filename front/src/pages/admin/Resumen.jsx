import { Link } from 'react-router-dom'
import { useCatalogo } from '../../lib/catalogo'
import { fotosDe, LINEAS, nombreLinea } from '../../lib/lineas'
import { formatoPrecio } from '../../lib/tienda'

export default function Resumen() {
  const { productos, estado } = useCatalogo()
  const conFoto = productos.filter((producto) => fotosDe(producto).length).length
  const sinFoto = productos.length - conFoto
  const cotizar = productos.filter((producto) => !producto.precio).length
  const marcas = new Set(productos.map((producto) => producto.marca).filter(Boolean)).size
  const recientes = productos.slice(0, 6)

  const cifras = [
    ['Piezas', productos.length],
    ['Con foto', conFoto],
    ['Sin foto', sinFoto, sinFoto > 0],
    ['Por cotizar', cotizar],
    ['Marcas', marcas],
    ['Pedidos', 0],
  ]

  return (
    <>
      {estado === 'error' && <p className="panel-aviso">El backend no responde. Ábrelo en la carpeta back.</p>}
      <div className="panel-cifras">
        {cifras.map(([etiqueta, valor, alerta]) => (
          <article key={etiqueta} className={`panel-cifra${alerta ? ' alerta' : ''}`}>
            <p className="mono text-graphite">{etiqueta}</p>
            <p className="x mt-3 text-4xl">{valor}</p>
          </article>
        ))}
      </div>

      <div className="panel-dos">
        <section className="panel-tarjeta">
          <h2 className="x text-2xl">Por línea</h2>
          {LINEAS.map((linea) => (
            <div key={linea.id} className="panel-fila">
              <span>{linea.nombre}</span>
              <strong>{productos.filter((producto) => producto.linea === linea.id).length}</strong>
            </div>
          ))}
          <div className="panel-fila">
            <span>Sin foto</span>
            <strong>{sinFoto}</strong>
          </div>
        </section>
        <section className="panel-tarjeta">
          <h2 className="x text-2xl">Sin foto</h2>
          {sinFoto === 0 ? (
            <p className="text-sm text-graphite">Todas las piezas ya tienen imagen.</p>
          ) : (
            productos
              .filter((producto) => !fotosDe(producto).length)
              .slice(0, 6)
              .map((producto) => (
                <div key={producto.slug} className="panel-fila">
                  <span>{producto.nombre}</span>
                  <strong>{producto.colorway}</strong>
                </div>
              ))
          )}
        </section>
      </div>

      <section className="panel-tarjeta">
        <div className="panel-cabecera">
          <h2 className="x text-2xl">Catálogo reciente</h2>
          <Link to="/admin/catalogo" className="btn btn-linea">
            Ver todos
          </Link>
        </div>
        <div className="panel-tabla-caja">
          <table className="panel-tabla">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Línea</th>
                <th>Precio</th>
                <th>Foto</th>
              </tr>
            </thead>
            <tbody>
              {recientes.map((producto) => (
                <tr key={producto.slug}>
                  <td>
                    <strong>{producto.nombre}</strong>
                    <span className="block text-sm text-graphite">{producto.colorway}</span>
                  </td>
                  <td className="mono">{nombreLinea(producto.linea)}</td>
                  <td>{producto.precio ? formatoPrecio(producto.precio) : 'Cotizar'}</td>
                  <td>
                    <span className={`panel-sello${fotosDe(producto).length ? '' : ' vacio'}`}>
                      {fotosDe(producto).length ? 'Con foto' : 'Sin foto'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
