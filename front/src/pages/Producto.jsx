import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { agregarAlCarrito, asegurarEnCarrito, leerCarrito } from '../lib/carrito'
import { fotosDe, nombreLinea } from '../lib/lineas'
import { enlacePedido, formatoPrecio, mensajePedido, porcentajeDescuento } from '../lib/tienda'

export default function Producto() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [producto, setProducto] = useState(undefined)
  const [seleccion, setSeleccion] = useState({ slug: '', talla: '' })
  const [fotoIndice, setFotoIndice] = useState(0)
  const [aviso, setAviso] = useState('')
  const [pulso, setPulso] = useState('')
  const talla = seleccion.slug === slug ? seleccion.talla : ''

  useEffect(() => {
    let vigente = true
    setProducto(undefined)
    setFotoIndice(0)
    fetch(`/api/productos/${slug}`)
      .then((respuesta) => (respuesta.ok ? respuesta.json() : null))
      .then((datos) => {
        if (!vigente) return
        setProducto(datos)
        const disponibles = (datos?.inventario?.length
          ? datos.inventario
          : (datos?.tallas || []).map((opcion) => ({ talla: opcion, unidades: null }))
        ).filter((item) => item.unidades !== 0)
        if (disponibles.length === 1) setSeleccion({ slug, talla: disponibles[0].talla })
      })
      .catch(() => {
        if (vigente) setProducto(null)
      })
    return () => {
      vigente = false
    }
  }, [slug])

  useEffect(() => {
    document.title = producto ? `${producto.nombre} — Templo USA` : producto === null ? 'Esto no — Templo USA' : 'Templo USA'
  }, [producto])

  if (producto === undefined) {
    return (
      <section className="banda banda-oscura">
        <p className="mono interior text-concrete">Cargando par…</p>
      </section>
    )
  }

  if (!producto) {
    return (
      <section className="banda banda-oscura">
        <div className="interior">
          <h1 className="x text-[clamp(48px,8vw,120px)]">Esto no.</h1>
          <Link to="/catalogo" className="btn btn-solido mt-8">
            Volver al catálogo
          </Link>
        </div>
      </section>
    )
  }

  const descuento = porcentajeDescuento(producto.precio, producto.precioAntes)
  const fotos = fotosDe(producto)
  const foto = fotos[fotoIndice] || fotos[0]
  const fila = (producto.inventario || []).find((item) => item.talla === talla)
  const seguir = producto.linea ? `/catalogo?linea=${producto.linea}` : '/catalogo'

  function volver() {
    const indice = window.history.state?.idx
    if (typeof indice === 'number' && indice > 0) navigate(-1)
    else navigate(seguir)
  }

  function marcar(estado) {
    setPulso(estado)
    window.setTimeout(() => setPulso(''), estado === 'listo' ? 1400 : 450)
  }

  function agregar() {
    if (!talla) {
      setAviso('Elige una talla')
      marcar('sacude')
      return
    }
    agregarAlCarrito(producto, talla, fila?.unidades ?? null)
    setAviso('')
    marcar('listo')
  }

  function pedir() {
    if (!talla) {
      setAviso('Elige una talla')
      marcar('sacude')
      return
    }
    asegurarEnCarrito(producto, talla, fila?.unidades ?? null)
    window.open(enlacePedido(mensajePedido(leerCarrito())), '_blank', 'noopener,noreferrer')
  }

  return (
    <section className="banda banda-oscura banda-corta pb-24">
      <div className="interior">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-linea" onClick={volver}>
            Volver
          </button>
          <Link to={seguir} className="btn btn-solido">
            Seguir comprando
          </Link>
          <p className="mono text-concrete">Estás en un producto</p>
        </div>
        <div className="grid gap-10 md:grid-cols-2">
        <div>
          <div className="mx-auto grid aspect-square w-full max-w-[380px] place-items-center bg-paper">
            {foto ? (
              <img
                src={foto}
                alt={`${producto.nombre} ${producto.colorway}`}
                className="h-full w-full object-contain p-8"
              />
            ) : (
              <span className="mono text-graphite">Sin foto</span>
            )}
          </div>
          {fotos.length > 1 && (
            <div className="galeria-minis">
              {fotos.map((src, indice) => (
                <button
                  key={src}
                  type="button"
                  className={`galeria-mini${(fotoIndice === indice || (!fotos[fotoIndice] && indice === 0)) ? ' activa' : ''}`}
                  onClick={() => setFotoIndice(indice)}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="bg-paper p-6 text-ink md:p-8">
          <p className="mono text-graphite">{nombreLinea(producto.linea)}</p>
          <h1 className="x mt-3 text-3xl md:text-4xl">{producto.nombre}</h1>
          <p className="mt-3 text-lg text-graphite">{producto.colorway}</p>
          <p className="mt-6 flex flex-wrap items-baseline gap-3">
            {producto.precio ? (
              <>
                <span className="x text-2xl">{formatoPrecio(producto.precio)}</span>
                {producto.precioAntes && (
                  <span className="text-stamp line-through decoration-2">{formatoPrecio(producto.precioAntes)}</span>
                )}
                {descuento && <span className="mono">−{descuento}%</span>}
              </>
            ) : (
              <span className="x text-2xl">Por confirmar</span>
            )}
          </p>
          <p className="mt-6 text-sm leading-6 text-graphite">{producto.descripcion}</p>

          <p className="mono mt-8 text-graphite">Talla</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(producto.inventario?.length
              ? producto.inventario
              : (producto.tallas || []).map((opcion) => ({ talla: opcion, unidades: null }))
            ).map(
              (item) => {
                const agotada = item.unidades === 0
                return (
                  <button
                    key={item.talla}
                    type="button"
                    disabled={agotada}
                    onClick={() => setSeleccion({ slug, talla: item.talla })}
                    className={`mono h-11 min-w-11 border px-3 ${
                      agotada
                        ? 'border-line-light text-graphite line-through'
                        : talla === item.talla
                          ? 'border-ink bg-ink text-paper'
                          : 'border-line-light text-ink'
                    }`}
                  >
                    {item.talla}
                    {item.unidades > 0 ? ` · ${item.unidades}` : ''}
                  </button>
                )
              },
            )}
          </div>

          <div className="acciones-producto">
            <button type="button" className={`btn btn-carrito${pulso ? ` ${pulso}` : ''}`} onClick={agregar}>
              {pulso === 'listo' ? 'En el carrito' : 'Agregar al carrito'}
            </button>
            <button type="button" className="btn btn-pedido" onClick={pedir}>
              Hacer pedido
            </button>
            <Link to={seguir} className="btn btn-pedido">
              Seguir comprando
            </Link>
          </div>
          {aviso && <p className="mono mt-4 text-graphite">{aviso}</p>}
          <p className="mt-4 text-xs leading-5 text-graphite">
            El pedido se arma en el carrito y se envía por WhatsApp.
          </p>
        </div>
        </div>
      </div>
    </section>
  )
}
