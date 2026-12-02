import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import Tablero from '../components/Tablero'
import { useCatalogo } from '../lib/catalogo'
import { LINEAS } from '../lib/lineas'
import { abrirCarrito, usarCarrito } from '../lib/carrito'
import { enlacePedido, mensajePedido } from '../lib/tienda'

const frases = ['Esto está pegando', 'Esto sí / esto no', 'Lo que más rotó esta semana', 'Si vas a vender, vende esto']

const entregas = [
  { ciudad: 'Medellín', barrio: 'Bostón', par: 'New Balance 530 White Silver Navy' },
  { ciudad: 'Bello', barrio: 'Zamora', par: 'Air Jordan 11 Retro Concord' },
  { ciudad: 'Medellín', barrio: 'Guayabal', par: 'Nike Mind 001' },
  { ciudad: 'Buenos Aires', barrio: '—', par: 'Nike Air Force 1 Triple White' },
  { ciudad: 'Paris - La Esmeralda', barrio: '—', par: 'Air Jordan Retro 1 Midnight Blue' },
  { ciudad: 'Santa Ana', barrio: '—', par: 'Creative Recreation Blanco' },
]

const valores = [
  { titulo: 'Criterio', texto: 'Recomendamos el par que sabemos que funciona, no el que sobra en la vitrina.' },
  { titulo: 'Honestidad', texto: 'Si un original no pasa el legit check, no entra. Si una talla no te queda, te lo decimos.' },
  { titulo: 'Calle', texto: 'Lo que se está usando ahora: silueta, color y cómo se lleva.' },
  { titulo: 'Cercanía', texto: 'WhatsApp, de persona a persona. Igual si compras un par o encargas una referencia.' },
  { titulo: 'Movimiento', texto: 'Lo que no está se trae bajo encargo, en 8 a 14 días hábiles, con abono del 50%.' },
]

const cinta = [...frases, ...frases]

export default function Home() {
  const { productos, estado } = useCatalogo()
  const destino = enlacePedido(mensajePedido(usarCarrito()))
  const recientes = productos.slice(0, 8)
  const destacado = recientes.find((producto) => producto.imagen)

  useEffect(() => {
    document.title = 'Templo USA — Sabes qué ponerte'
  }, [])

  return (
    <>
      <section className="banda banda-oscura !pt-8 !pb-14">
        <div className="interior">
          <div className="mono mb-10 flex flex-wrap justify-between gap-3 text-concrete">
            <span>Streetwear</span>
            <span>Tenis</span>
            <span>Detal</span>
            <span>USA</span>
          </div>
          <div className="grid items-end gap-10 md:grid-cols-[1.15fr_0.85fr]">
            <div>
              <h1 className="x text-[clamp(40px,6vw,88px)]">
                Sabes qué ponerte.
                <br />
                <span className="text-concrete">Sabes qué vender.</span>
              </h1>
              <p className="mt-6 max-w-xl text-concrete">
                Templo USA no es una vitrina. Es el lugar donde se sabe qué par se está usando y cuál vale la pena.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/catalogo" className="btn btn-solido">
                  Ver pares
                </Link>
                {destino ? (
                  <a href={destino} target="_blank" rel="noreferrer" className="btn btn-linea">
                    Escribir
                  </a>
                ) : (
                  <button type="button" className="btn btn-linea" onClick={abrirCarrito}>
                    Escribir
                  </button>
                )}
              </div>
            </div>
            <div className="grid gap-6">
              {destacado ? (
                <img
                  src={destacado.imagen}
                  alt={`${destacado.nombre} ${destacado.colorway}`}
                  className="par-flota w-full bg-paper object-contain"
                />
              ) : (
                <div className="grid min-h-64 place-items-center bg-paper text-ink">
                  <p className="mono">{estado === 'error' ? 'Catálogo sin conexión' : 'Sin foto todavía'}</p>
                </div>
              )}
              <Tablero />
            </div>
          </div>
        </div>
      </section>

      <div className="tira" aria-hidden="true">
        <div className="tira-run">
          {cinta.map((frase, indice) => (
            <span key={`${frase}-${indice}`}>{frase}</span>
          ))}
        </div>
      </div>

      <section className="banda banda-clara">
        <div className="interior">
          <div className="codigo mono">
            <span>
              <b>USA—01</b>
            </span>
            <span>Ocho líneas</span>
          </div>
          <h2 className="x text-[clamp(40px,6vw,96px)]">El catálogo</h2>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LINEAS.map((linea) => {
              const cantidad = productos.filter((producto) => producto.linea === linea.id).length
              return (
                <Link key={linea.id} to={`/catalogo?linea=${linea.id}`} className="sello linea-carta grid gap-4 bg-ink p-6 text-paper">
                  <span className="mono text-concrete">{cantidad} piezas</span>
                  <p className="x linea-nombre">{linea.nombre}</p>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      <section className="banda banda-oscura">
        <div className="interior">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mono text-concrete">USA—02 · En la calle</p>
              <h2 className="x mt-4 text-[clamp(36px,5vw,80px)]">Lo último que entró</h2>
            </div>
            <Link to="/catalogo" className="mono text-paper">
              Ver las {productos.length} piezas
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recientes.map((producto) => (
              <ProductCard key={producto.slug} producto={producto} />
            ))}
          </div>
        </div>
      </section>

      <section className="banda banda-clara">
        <div className="interior">
          <div className="codigo mono">
            <span>
              <b>USA—03</b>
            </span>
            <span>Ya salieron</span>
          </div>
          <h2 className="x text-[clamp(36px,5vw,80px)]">Entregas reales</h2>
          <ul className="mt-10 border-t-2 border-ink">
            {entregas.map((entrega) => (
              <li key={`${entrega.ciudad}-${entrega.par}`} className="grid gap-1 border-b border-line-light py-4 md:grid-cols-[220px_1fr] md:items-baseline">
                <p className="mono text-graphite">
                  {entrega.ciudad}
                  {entrega.barrio !== '—' ? ` · ${entrega.barrio}` : ''}
                </p>
                <p className="font-semibold">{entrega.par}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="banda banda-oscura">
        <div className="interior">
          <div className="codigo mono">
            <span>
              <b>USA—04</b>
            </span>
            <span>Cómo cuidamos el par</span>
          </div>
          <h2 className="x mb-10 text-[clamp(36px,5vw,80px)]">
            Decirlo
            <br />
            <span className="text-concrete">con calle.</span>
          </h2>
          <div className="border-t-2 border-paper">
            {valores.map((valor) => (
              <article key={valor.titulo} className="grid gap-3 border-b border-line py-5 md:grid-cols-[240px_1fr] md:items-baseline">
                <h3 className="x text-3xl">{valor.titulo}</h3>
                <p className="text-concrete">{valor.texto}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
