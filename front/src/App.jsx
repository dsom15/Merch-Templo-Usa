import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Admin from './pages/Admin'
import CatalogoAdmin from './pages/admin/CatalogoAdmin'
import Ordenes from './pages/admin/Ordenes'
import Resumen from './pages/admin/Resumen'
import Carrito from './pages/Carrito'
import Catalogo from './pages/Catalogo'
import Home from './pages/Home'
import Nosotros from './pages/Nosotros'
import Preguntas from './pages/Preguntas'
import Producto from './pages/Producto'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="admin" element={<Admin />}>
          <Route index element={<Resumen />} />
          <Route path="catalogo" element={<CatalogoAdmin />} />
          <Route path="ordenes" element={<Ordenes />} />
        </Route>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="originales" element={<Navigate to="/catalogo" replace />} />
          <Route path="sneakers" element={<Navigate to="/catalogo" replace />} />
          <Route path="catalogo" element={<Catalogo />} />
          <Route path="carrito" element={<Carrito />} />
          <Route path="producto/:slug" element={<Producto />} />
          <Route path="nosotros" element={<Nosotros />} />
          <Route path="preguntas" element={<Preguntas />} />
          <Route
            path="*"
            element={
              <section className="banda banda-oscura">
                <div className="interior">
                  <h1 className="x text-[clamp(48px,8vw,120px)]">Esto no.</h1>
                </div>
              </section>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
