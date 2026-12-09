import { Link } from 'react-router-dom'
import useVaquita from '../Hooks/useVaquita.jsx'
import { formatoPesos, nombreCorto } from '../utils/formato.js'

export default function ListaGastos({ grupo }) {
  const { resumen } = useVaquita()

  if (!resumen) return <p className="text-center text-muted">Cargando...</p>

  const gastos = resumen.gastos
  const total = gastos.reduce((acc, g) => acc + g.importe, 0)
  const nombre = (id) => nombreCorto(grupo.miembros.find((u) => u.id === id))

  return (
    <div className="table-responsive">
      <table className="table table-striped align-middle">
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Usuario</th>
            <th>Detalle</th>
            <th>Rubro</th>
            <th className="text-end">Importe</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {gastos.length === 0 && (
            <tr>
              <td colSpan="6" className="text-center text-muted py-4">
                Todavía no hay gastos en este grupo
              </td>
            </tr>
          )}
          {gastos.map((g) => (
            <tr key={g.id}>
              <td>{new Date(g.fecha).toLocaleDateString('es-AR')}</td>
              <td>{nombre(g.pagadorId)}</td>
              <td>{g.descripcion}</td>
              <td>{g.rubro || '-'}</td>
              <td className="text-end">{formatoPesos(g.importe)}</td>
              <td className="text-end">
                <Link
                  to={`/GastosModif/${g.id}`}
                  className="btn btn-outline-secondary btn-sm"
                >
                  Editar
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th colSpan="4">Total</th>
            <th className="text-end">{formatoPesos(total)}</th>
            <th></th>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}