import { useState } from 'react'
import { borrarProducto, guardarProducto, useCatalogo } from '../../lib/catalogo'
import { fotosDe, LINEAS, nombreLinea, tallasDeLinea } from '../../lib/lineas'
import { formatoPrecio } from '../../lib/tienda'

const vacio = {
  nombre: '',
  colorway: '',
  marca: '',
  linea: 'accesorios',
  precio: '',
  precioAntes: '',
  descripcion: '',
}

function filasDe(producto) {
  if (producto?.inventario?.length) {
    return producto.inventario.map((item) => ({ talla: item.talla, unidades: item.unidades ?? '' }))
  }
  const tallas = producto?.tallas?.length ? producto.tallas : tallasDeLinea(producto?.linea || 'accesorios')
  return tallas.map((talla) => ({ talla: String(talla), unidades: '' }))
}

function totalUnidades(producto) {
  if (!producto.inventario?.length) return '—'
  if (producto.inventario.every((item) => item.unidades === null)) return '—'
  return producto.inventario.reduce((suma, item) => suma + (Number(item.unidades) || 0), 0)
}

function camposDe(producto) {
  return {
    nombre: producto.nombre,
    colorway: producto.colorway,
    marca: producto.marca,
    linea: LINEAS.some((linea) => linea.id === producto.linea) ? producto.linea : 'accesorios',
    precio: producto.precio ?? '',
    precioAntes: producto.precioAntes ?? '',
    descripcion: producto.descripcion,
  }
}

let consecutivoFoto = 0

function Ficha({ producto, onCerrar, onGuardado }) {
  const [campos, setCampos] = useState(() => (producto ? camposDe(producto) : vacio))
  const [inventario, setInventario] = useState(() => filasDe(producto))
  const [galeria, setGaleria] = useState(() => fotosDe(producto).map((src) => ({ id: src, src, file: null })))
  const [aviso, setAviso] = useState('')
  const [guardando, setGuardando] = useState(false)

  function cambiar(evento) {
    const { name, value } = evento.target
    setCampos((actual) => ({ ...actual, [name]: value }))
    if (name !== 'linea') return
    setInventario((actual) => {
      const sinUnidades = actual.every((fila) => fila.unidades === '' || fila.unidades === null)
      if (!sinUnidades) return actual
      return tallasDeLinea(value).map((talla) => ({ talla, unidades: '' }))
    })
  }

  function agregarFotos(evento) {
    const archivos = [...(evento.target.files || [])]
    evento.target.value = ''
    setGaleria((actual) => {
      const cupo = 12 - actual.length
      if (archivos.length > cupo) setAviso('Máximo 12 fotos por producto')
      else setAviso('')
      const entran = archivos.slice(0, Math.max(cupo, 0)).map((file) => {
        consecutivoFoto += 1
        return { id: `nueva-${consecutivoFoto}`, src: URL.createObjectURL(file), file }
      })
      return [...actual, ...entran]
    })
  }

  function quitarFoto(id) {
    setGaleria((actual) => {
      const foto = actual.find((item) => item.id === id)
      if (foto?.file) URL.revokeObjectURL(foto.src)
      return actual.filter((item) => item.id !== id)
    })
  }

  function moverFoto(indice, delta) {
    setGaleria((actual) => {
      const destino = indice + delta
      if (destino < 0 || destino >= actual.length) return actual
      const copia = [...actual]
      const [foto] = copia.splice(indice, 1)
      copia.splice(destino, 0, foto)
      return copia
    })
  }

  async function enviar(evento) {
    evento.preventDefault()
    setGuardando(true)
    setAviso('')
    const guardadasIniciales = fotosDe(producto)
    const guardadas = []
    const nuevas = []
    const orden = []
    galeria.forEach((foto) => {
      if (foto.file) {
        orden.push(`nueva:${nuevas.length}`)
        nuevas.push(foto.file)
      } else {
        orden.push(foto.src)
        guardadas.push(foto.src)
      }
    })
    const quitar = guardadasIniciales.filter((src) => !guardadas.includes(src))
    try {
      await guardarProducto(
        producto?.slug,
        {
          ...campos,
          inventario: JSON.stringify(inventario),
          ordenFotos: JSON.stringify(orden),
          quitarFotos: JSON.stringify(quitar),
        },
        nuevas,
      )
      onGuardado()
    } catch (error) {
      setAviso(error.message)
      setGuardando(false)
    }
  }

  return (
    <form onSubmit={enviar} className="panel-tarjeta">
      <div className="panel-cabecera">
        <h2 className="x text-2xl">{producto ? 'Editar producto' : 'Nuevo producto'}</h2>
        <button type="button" className="btn btn-linea" onClick={onCerrar}>
          Volver
        </button>
      </div>

      <section className="panel-fotos">
        <div className="panel-cabecera">
          <div>
            <p className="mono text-graphite">Fotos</p>
            <p className="panel-pista">
              Sube una o varias. La primera es la portada del catálogo. Puedes cambiar el orden antes de guardar.
            </p>
          </div>
          <span className="mono text-graphite">{galeria.length} / 12</span>
        </div>
        {galeria.length > 0 && (
          <div className="panel-fotos-lista">
            {galeria.map((foto, indice) => (
              <article key={foto.id} className={`panel-foto${indice === 0 ? ' portada' : ''}`}>
                <img src={foto.src} alt="" />
                <p className="mono text-graphite">{indice === 0 ? 'Portada' : `Foto ${indice + 1}`}</p>
                <div className="panel-foto-acciones">
                  <button type="button" className="btn btn-linea" disabled={indice === 0} onClick={() => moverFoto(indice, -1)}>
                    Antes
                  </button>
                  <button
                    type="button"
                    className="btn btn-linea"
                    disabled={indice === galeria.length - 1}
                    onClick={() => moverFoto(indice, 1)}
                  >
                    Después
                  </button>
                  <button type="button" className="btn btn-linea" onClick={() => quitarFoto(foto.id)}>
                    Quitar
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
        <label className="panel-drop">
          <span className="mono text-graphite">Agregar fotos</span>
          <input type="file" accept="image/*" multiple onChange={agregarFotos} />
        </label>
      </section>

      <div className="panel-rejilla">
        <label className="panel-campo">
          <span>Nombre</span>
          <input name="nombre" value={campos.nombre} onChange={cambiar} required />
        </label>
        <label className="panel-campo">
          <span>Marca</span>
          <input name="marca" value={campos.marca} onChange={cambiar} />
        </label>
        <label className="panel-campo">
          <span>Color</span>
          <input name="colorway" value={campos.colorway} onChange={cambiar} />
        </label>
        <label className="panel-campo">
          <span>Línea</span>
          <select name="linea" value={campos.linea} onChange={cambiar}>
            {LINEAS.map((linea) => (
              <option key={linea.id} value={linea.id}>
                {linea.nombre}
              </option>
            ))}
          </select>
        </label>
        <label className="panel-campo">
          <span>Precio</span>
          <input name="precio" value={campos.precio} onChange={cambiar} inputMode="numeric" />
        </label>
        <label className="panel-campo">
          <span>Precio anterior</span>
          <input name="precioAntes" value={campos.precioAntes} onChange={cambiar} inputMode="numeric" />
        </label>
        <div className="panel-campo panel-campo-ancho">
          <span>Inventario por talla</span>
          <div className="panel-stock-lista">
            {inventario.map((fila, indice) => (
              <div key={indice} className="panel-stock">
                <input
                  value={fila.talla}
                  aria-label={`Talla ${indice + 1}`}
                  placeholder="Talla"
                  onChange={(evento) =>
                    setInventario((actual) => actual.map((item, i) => (i === indice ? { ...item, talla: evento.target.value } : item)))
                  }
                />
                <input
                  value={fila.unidades}
                  aria-label={`Unidades talla ${fila.talla || indice + 1}`}
                  inputMode="numeric"
                  placeholder="Unidades"
                  onChange={(evento) =>
                    setInventario((actual) =>
                      actual.map((item, i) => (i === indice ? { ...item, unidades: evento.target.value.replace(/[^\d]/g, '') } : item)),
                    )
                  }
                />
                <button type="button" className="btn btn-linea" onClick={() => setInventario((actual) => actual.filter((_, i) => i !== indice))}>
                  Quitar
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-linea mt-2 justify-self-start"
            onClick={() => setInventario((actual) => [...actual, { talla: '', unidades: '' }])}
          >
            Agregar talla
          </button>
        </div>
        <label className="panel-campo panel-campo-ancho">
          <span>Descripción</span>
          <textarea name="descripcion" value={campos.descripcion} onChange={cambiar} rows={3} />
        </label>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-solido" disabled={guardando}>
          {guardando ? 'Guardando' : 'Guardar'}
        </button>
        {aviso && <span className="mono text-stamp">{aviso}</span>}
      </div>
    </form>
  )
}

export default function CatalogoAdmin() {
  const { productos, estado, recargar } = useCatalogo()
  const [linea, setLinea] = useState('todos')
  const [busca, setBusca] = useState('')
  const [modo, setModo] = useState(null)

  const visibles = productos.filter((producto) => {
    const coincideLinea = linea === 'todos' || producto.linea === linea
    const texto = `${producto.nombre} ${producto.marca} ${producto.colorway}`.toLowerCase()
    return coincideLinea && texto.includes(busca.trim().toLowerCase())
  })

  const conteo = (valor) => (valor === 'todos' ? productos.length : productos.filter((producto) => producto.linea === valor).length)

  async function eliminar(producto) {
    if (!window.confirm(`¿Quitar ${producto.nombre} del catálogo?`)) return
    try {
      await borrarProducto(producto.slug)
      recargar()
    } catch (error) {
      window.alert(error.message)
    }
  }

  if (modo === 'nuevo' || modo) {
    const producto = modo === 'nuevo' ? null : productos.find((item) => item.slug === modo)
    return (
      <Ficha
        key={modo}
        producto={producto}
        onCerrar={() => setModo(null)}
        onGuardado={() => {
          setModo(null)
          recargar()
        }}
      />
    )
  }

  return (
    <>
      {estado === 'error' && <p className="panel-aviso">El backend no responde. Ábrelo en la carpeta back.</p>}
      <div className="panel-cabecera">
        <input
          value={busca}
          onChange={(evento) => setBusca(evento.target.value)}
          placeholder="Buscar marca, producto o color"
          className="panel-busca"
        />
        <button type="button" className="btn btn-solido" onClick={() => setModo('nuevo')}>
          Nuevo producto
        </button>
      </div>
      <div className="panel-pestanas">
        {[['todos', 'Todos'], ...LINEAS.map((item) => [item.id, item.nombre])].map(([valor, etiqueta]) => (
          <button key={valor} type="button" className={`panel-pestana${linea === valor ? ' activa' : ''}`} onClick={() => setLinea(valor)}>
            {etiqueta}
            <span>{conteo(valor)}</span>
          </button>
        ))}
      </div>
      <div className="panel-tabla-caja">
        <table className="panel-tabla">
          <thead>
            <tr>
              <th>Imagen</th>
              <th>Nombre</th>
              <th>Precio</th>
              <th>Inventario</th>
              <th>Estado</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {visibles.map((producto) => {
              const fotos = fotosDe(producto)
              return (
                <tr key={producto.slug}>
                  <td>
                    {fotos[0] ? (
                      <img src={fotos[0]} alt="" className="panel-mini" />
                    ) : (
                      <span className="panel-mini panel-mini-vacio mono">Sin foto</span>
                    )}
                    {fotos.length > 1 && <span className="mono mt-1 block text-graphite">{fotos.length} fotos</span>}
                  </td>
                  <td>
                    <strong>{producto.nombre}</strong>
                    <span className="block text-sm text-graphite">
                      {nombreLinea(producto.linea)}
                      {producto.marca ? ` · ${producto.marca}` : ''}
                      {producto.colorway ? ` · ${producto.colorway}` : ''}
                    </span>
                  </td>
                  <td>
                    {producto.precio ? formatoPrecio(producto.precio) : 'Cotizar'}
                    {producto.precioAntes && (
                      <span className="block text-sm text-stamp line-through">{formatoPrecio(producto.precioAntes)}</span>
                    )}
                  </td>
                  <td className="mono">{totalUnidades(producto)}</td>
                  <td>
                    <span className={`panel-sello${fotos.length ? '' : ' vacio'}`}>{fotos.length ? 'Con foto' : 'Sin foto'}</span>
                  </td>
                  <td className="panel-acciones">
                    <button type="button" className="btn btn-linea" onClick={() => setModo(producto.slug)}>
                      Editar
                    </button>
                    <button type="button" className="btn btn-linea" onClick={() => eliminar(producto)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              )
            })}
            {visibles.length === 0 && (
              <tr>
                <td colSpan={6} className="panel-vacio">
                  No hay productos con ese filtro
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}
