import { useEffect } from 'react'
import { abrirCarrito, usarCarrito } from '../lib/carrito'
import { enlacePedido, mensajePedido } from '../lib/tienda'

export default function Nosotros() {
  const destino = enlacePedido(mensajePedido(usarCarrito()))

  useEffect(() => {
    document.title = 'La marca — Templo USA'
  }, [])

  return (
    <section className="banda banda-clara">
      <div className="interior max-w-4xl">
        <div className="codigo mono">
          <span>
            <b>USA—MK</b>
          </span>
          <span>Propósito</span>
        </div>
        <h1 className="x text-[clamp(48px,9vw,140px)]">
          Darle
          <br />
          criterio
          <br />
          a la calle.
        </h1>
        <div className="mt-10 grid gap-5 text-lg leading-8 md:grid-cols-2">
          <p>
            Templo USA existe para que nadie compre a ciegas. Al que se viste le dice qué ponerse. El producto es el punto de partida, no el discurso.
          </p>
          <p className="text-graphite">
            Los originales entran solo con legit check. Los sneakers son la línea de uso diario. Lo que no está se trae bajo encargo. Y si un par no te sirve, te lo decimos.
          </p>
        </div>
        <p className="x mt-12 text-[clamp(28px,4vw,56px)]">Esto no es una vitrina. Es el lugar donde se sabe.</p>
        {destino ? (
          <a href={destino} target="_blank" rel="noreferrer" className="btn btn-solido mt-8">
            Hablar con Templo USA
          </a>
        ) : (
          <button type="button" className="btn btn-solido mt-8" onClick={abrirCarrito}>
            Hablar con Templo USA
          </button>
        )}
      </div>
    </section>
  )
}
