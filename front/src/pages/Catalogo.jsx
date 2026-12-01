import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useCatalogo } from '../lib/catalogo'
import { LINEAS, nombreLinea } from '../lib/lineas'

export default function Catalogo() {
  const [params, setParams] = useSearchParams()
  const linea = params.get('linea') || ''
  const activa = LINEAS.find((item) => item.id === linea)
  const { productos, estado } = useCatalogo()
  const [busqueda, setBusqueda] = useState('')
  const titulo = activa?.nombre || 'Catálogo'

  useEffect(() => {
    document.title = `${titulo} — Templo USA`
  }, [titulo])

  const lista = useMemo(() => {
    const base = activa ? productos.filter((producto) => producto.linea === activa.id) : productos
    const texto = busqueda.trim().toLowerCase()
    if (!texto) return base
    return base.filter((producto) =>
      `${producto.nombre} ${producto.colorway} ${producto.marca} ${nombreLinea(producto.linea)}`.toLowerCase().includes(texto),
    )
  }, [activa, busqueda, productos])

  function elegir(id) {
    setParams(id ? { linea: id } : {})
  }

  return (
    <section className="banda banda-clara">
      <div className="interior">
        <div className="codigo mono">
          <span>
            <b>USA—CT</b>
          </span>
          <span>{lista.length} piezas</span>
        </div>
        <h1 className="x text-[clamp(48px,8vw,120px)]">{titulo}</h1>
        <p className="mt-4 max-w-xl text-graphite">
          Accesorios, busos, camisetas, gorras, relojes originales, tenis Nike, zapatos de dama y zapatos de hombre.
        </p>

        <div className="mt-8 flex flex-wrap gap-2">
          <button type="button" className={`linea-chip${activa ? '' : ' activa'}`} onClick={() => elegir('')}>
            Todas
          </button>
          {LINEAS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`linea-chip${activa?.id === item.id ? ' activa' : ''}`}
              onClick={() => elegir(item.id)}
            >
              {item.nombre}
            </button>
          ))}
        </div>

        <label className="mt-10 block max-w-md">
          <span className="mono text-graphite">Buscar</span>
          <input
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
            placeholder="Marca, producto o color"
            className="mt-2 w-full border-0 border-b border-ink bg-transparent py-3 text-ink outline-none placeholder:text-graphite"
          />
        </label>

        {estado === 'error' ? (
          <p className="mt-10 text-graphite">El catálogo no responde. Revisa que el backend esté corriendo.</p>
        ) : lista.length === 0 ? (
          <p className="mt-10 text-graphite">{estado === 'cargando' ? 'Cargando piezas…' : 'No hay piezas en esta línea.'}</p>
        ) : (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {lista.map((producto) => (
              <ProductCard key={producto.slug} producto={producto} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
