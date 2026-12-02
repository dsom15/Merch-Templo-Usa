import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import Banner from './Banner'
import Cajon from './Cajon'
import { abrirCarrito, piezasEnCarrito, usarCarrito } from '../lib/carrito'
import { TELEFONO, enlacePedido, mensajePedido } from '../lib/tienda'

const enlaces = [
  { to: '/', label: 'Inicio' },
  { to: '/catalogo', label: 'Catálogo' },
  { to: '/nosotros', label: 'La marca' },
  { to: '/preguntas', label: 'Preguntas' },
]

function claseEnlace({ isActive }) {
  return `mono transition ${isActive ? 'text-paper' : 'text-concrete hover:text-paper'}`
}

export default function Layout() {
  const [abierto, setAbierto] = useState(false)
  const { pathname } = useLocation()
  const carrito = usarCarrito()
  const piezas = piezasEnCarrito(carrito)
  const destino = enlacePedido(mensajePedido(carrito))

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-ink">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-4 py-3 md:px-10">
          <NavLink to="/" className="w-16 shrink-0" onClick={() => setAbierto(false)}>
            <img src="/usa.png" alt="Templo USA" className="logo-img" />
          </NavLink>

          <nav className="hidden items-center gap-5 md:flex">
            {enlaces.map((enlace) => (
              <NavLink key={enlace.to} to={enlace.to} end={enlace.to === '/'} className={claseEnlace}>
                {enlace.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button type="button" className="mono text-paper" onClick={() => { setAbierto(false); abrirCarrito() }}>
              Carrito{piezas > 0 ? ` ${piezas}` : ''}
            </button>
            {destino ? (
              <a href={destino} target="_blank" rel="noreferrer" className="btn btn-solido solo-ancho">
                WhatsApp
              </a>
            ) : (
              <button type="button" className="btn btn-solido solo-ancho" onClick={() => { setAbierto(false); abrirCarrito() }}>
                WhatsApp
              </button>
            )}
            <button type="button" className="mono text-paper md:hidden" aria-expanded={abierto} onClick={() => setAbierto((valor) => !valor)}>
              {abierto ? 'Cerrar' : 'Menú'}
            </button>
          </div>
        </div>

        {abierto && (
          <nav className="flex flex-col border-t border-line md:hidden">
            {enlaces.map((enlace) => (
              <NavLink
                key={enlace.to}
                to={enlace.to}
                className="mono border-b border-line px-4 py-4 text-paper"
                onClick={() => setAbierto(false)}
              >
                {enlace.label}
              </NavLink>
            ))}
            <button
              type="button"
              className="mono border-b border-line px-4 py-4 text-left text-paper"
              onClick={() => { setAbierto(false); abrirCarrito() }}
            >
              Carrito{piezas > 0 ? ` ${piezas}` : ''}
            </button>
          </nav>
        )}
      </header>

      <main className="flex-1">
        <div key={pathname} className="page-in">
          {!pathname.startsWith('/producto') && <Banner />}
          <Outlet />
        </div>
      </main>

      <footer className="banda banda-oscura border-t border-line !py-12">
        <div className="interior grid gap-10 md:grid-cols-3">
          <div>
            <img src="/usa.png" alt="Templo USA" className="logo-img logo-pie" />
            <p className="mt-4 max-w-xs text-sm text-concrete">
              Darle criterio a la calle. Sabes qué ponerte. Sabes qué vender.
            </p>
          </div>
          <div>
            <p className="mono text-concrete">Templo USA</p>
            <ul className="mt-4 space-y-2">
              {enlaces.map((enlace) => (
                <li key={enlace.to}>
                  <NavLink to={enlace.to} className="text-sm font-medium text-paper hover:text-concrete">
                    {enlace.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mono text-concrete">WhatsApp</p>
            <a href={`tel:${TELEFONO.replace(/\s/g, '')}`} className="x mt-4 block text-3xl">
              {TELEFONO}
            </a>
            {destino ? (
              <a href={destino} target="_blank" rel="noreferrer" className="btn btn-linea mt-5">
                Escribir ahora
              </a>
            ) : (
              <button type="button" className="btn btn-linea mt-5" onClick={abrirCarrito}>
                Escribir ahora
              </button>
            )}
          </div>
        </div>
        <p className="mono interior mt-10 border-t border-line pt-4 text-concrete">
          Templo USA · Hecho en la calle · Al detal
        </p>
      </footer>

      <Cajon />

      {destino ? (
        <a href={destino} target="_blank" rel="noreferrer" className="x fixed right-4 bottom-4 z-50 bg-paper px-4 py-3 text-sm text-ink">
          WhatsApp
        </a>
      ) : (
        <button type="button" className="x fixed right-4 bottom-4 z-50 bg-paper px-4 py-3 text-sm text-ink" onClick={abrirCarrito}>
          WhatsApp
        </button>
      )}
    </div>
  )
}
