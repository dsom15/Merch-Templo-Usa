import { useState } from 'react'

const filtros = ['todos', 'pendiente', 'confirmada', 'enviada', 'entregada', 'cancelada']
const etiquetas = {
  todos: 'Todos',
  pendiente: 'Pendiente',
  confirmada: 'Confirmada',
  enviada: 'Enviada',
  entregada: 'Entregada',
  cancelada: 'Cancelada',
}

export default function Ordenes() {
  const [filtro, setFiltro] = useState('todos')

  return (
    <>
      <div className="panel-cabecera">
        <p className="max-w-xl text-sm text-graphite">
          Cuando entren pedidos por la tienda aparecen aquí. Por ahora no hay ninguno.
        </p>
      </div>
      <div className="panel-pestanas">
        {filtros.map((item) => (
          <button key={item} type="button" className={`panel-pestana${filtro === item ? ' activa' : ''}`} onClick={() => setFiltro(item)}>
            {etiquetas[item]}
            <span>0</span>
          </button>
        ))}
      </div>
      <div className="panel-tabla-caja">
        <table className="panel-tabla">
          <thead>
            <tr>
              <th>Orden</th>
              <th>Cliente</th>
              <th>Total</th>
              <th>Estado</th>
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={5} className="panel-vacio">
                No hay órdenes
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  )
}
