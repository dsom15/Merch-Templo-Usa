import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { entrarAdmin, haySesionAdmin, salirAdmin } from '../lib/catalogo'

const titulos = {
  '/admin': 'Dashboard',
  '/admin/catalogo': 'Catálogo',
  '/admin/ordenes': 'Órdenes',
}

function claseEnlace({ isActive }) {
  return `panel-enlace${isActive ? ' activo' : ''}`
}

function Login({ onListo }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [aviso, setAviso] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(evento) {
    evento.preventDefault()
    setEnviando(true)
    setAviso('')
    try {
      await entrarAdmin(email, password)
      onListo(true)
    } catch (error) {
      setAviso(error.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="panel-login">
      <form onSubmit={enviar} className="panel-login-caja on-light">
        <img src="/usa.png" alt="Templo USA" className="logo-img" />
        <h1 className="x mt-6 text-4xl">Panel</h1>
        <p className="mono mt-3 text-graphite">Fotos, precios y catálogo</p>
        <label className="panel-campo mt-8">
          <span>Correo electrónico</span>
          <input type="email" value={email} onChange={(evento) => setEmail(evento.target.value)} required autoComplete="username" />
        </label>
        <label className="panel-campo">
          <span>Contraseña</span>
          <input type="password" value={password} onChange={(evento) => setPassword(evento.target.value)} required autoComplete="current-password" />
        </label>
        {aviso && <p className="mono text-stamp">{aviso}</p>}
        <button type="submit" className="btn btn-solido mt-2" disabled={enviando}>
          {enviando ? 'Entrando' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}

export default function Admin() {
  const [dentro, setDentro] = useState(haySesionAdmin)
  const { pathname } = useLocation()
  const titulo = titulos[pathname] || 'Panel'

  useEffect(() => {
    document.title = `${titulo} — Templo USA`
    const alCerrar = () => setDentro(haySesionAdmin())
    window.addEventListener('themp10-sesion', alCerrar)
    return () => window.removeEventListener('themp10-sesion', alCerrar)
  }, [titulo])

  if (!dentro) return <Login onListo={setDentro} />

  function salir() {
    salirAdmin()
    setDentro(false)
  }

  return (
    <div className="panel">
      <aside className="panel-lado">
        <div className="panel-marca">
          <img src="/usa.png" alt="Templo USA" className="logo-img" />
          <span className="mono">Panel</span>
        </div>
        <nav className="panel-nav">
          <NavLink to="/admin" end className={claseEnlace}>
            Dashboard
          </NavLink>
          <NavLink to="/admin/ordenes" className={claseEnlace}>
            Órdenes
          </NavLink>
          <NavLink to="/admin/catalogo" className={claseEnlace}>
            Catálogo
          </NavLink>
          <NavLink to="/" className="panel-enlace">
            Ver tienda
          </NavLink>
        </nav>
        <button type="button" className="panel-salir" onClick={salir}>
          Cerrar sesión
        </button>
      </aside>
      <div className="panel-cuerpo">
        <header className="panel-barra">
          <h1 className="x text-3xl">{titulo}</h1>
          <span className="mono text-concrete">Templo USA</span>
        </header>
        <div className="panel-contenido">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
