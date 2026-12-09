import { useState } from 'react'
import { toast } from 'react-toastify'
import useVaquita from '../Hooks/useVaquita.jsx'
import { formatoPesos, formatoSaldo, nombreCorto } from '../utils/formato.js'

// fila del Cuadro 2, con el pago de esa deuda
function FilaDeuda({ deuda, grupoId, nombre }) {
  const { registrarPago } = useVaquita()
  const [monto, setMonto] = useState(deuda.importe)

  async function pagar() {
    const r = await registrarPago({
      grupoId,
      deId: deuda.deId,
      aId: deuda.aId,
      importe: monto,
    })
    if (r.ok) toast.success(`Pago registrado: ${nombre(deuda.deId)} a ${nombre(deuda.aId)}`)
    else toast.error(r.error)
  }

  return (
    <tr>
      <td>
        {nombre(deuda.deId)} &gt; {nombre(deuda.aId)}
      </td>
      <td>{formatoPesos(deuda.importe)}</td>
      <td style={{ minWidth: 200 }}>
        <div className="input-group input-group-sm">
          <input
            type="number"
            min="0.01"
            step="0.01"
            className="form-control"
            aria-label="Importe a pagar"
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
          />
          <button className="btn btn-success" onClick={pagar}>
            Pagar
          </button>
        </div>
      </td>
    </tr>
  )
}

export default function Saldos({ grupo }) {
  const { resumen, cerrarGrupo } = useVaquita()

  if (!resumen) return <p className="text-center text-muted">Cargando...</p>

  const nombre = (id) => nombreCorto(grupo.miembros.find((u) => u.id === id))

  // total gastado por rubro
  const porRubro = {}
  resumen.gastos.forEach((g) => {
    const clave = g.rubro || 'Sin rubro'
    porRubro[clave] = (porRubro[clave] || 0) + g.importe
  })

  async function cerrar() {
    if (!window.confirm(`¿Cerrar el grupo "${grupo.descripcion}"?`)) return
    const res = await cerrarGrupo(grupo.id)
    if (res.ok) toast.success('Grupo cerrado')
    else toast.error(res.error)
  }

  return (
    <>
      <h6>Resumen de saldos</h6>
      <table className="table table-sm">
        <thead>
          <tr>
            <th>Persona</th>
            <th>Total Gastos</th>
            <th>Saldo</th>
          </tr>
        </thead>
        <tbody>
          {resumen.saldos.filas.map((f) => (
            <tr key={f.id}>
              <td>{nombre(f.id)}</td>
              <td>{formatoPesos(f.totalGastos)}</td>
              <td className={f.saldo > 0 ? 'saldo-positivo' : f.saldo < 0 ? 'saldo-negativo' : ''}>
                {formatoSaldo(f.saldo)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th>Total</th>
            <th colSpan="2">
              {formatoPesos(resumen.saldos.total)} ({formatoPesos(resumen.saldos.cuota)} c/u)
            </th>
          </tr>
        </tfoot>
      </table>

      <h6 className="mt-4">Deudas entre integrantes</h6>
      <table className="table table-sm align-middle">
        <thead>
          <tr>
            <th>Deudor &gt; Acreedor</th>
            <th>Debe</th>
            <th>Registrar pago</th>
          </tr>
        </thead>
        <tbody>
          {resumen.deudas.length === 0 && (
            <tr>
              <td colSpan="3" className="text-center text-muted py-3">
                No hay deudas pendientes
              </td>
            </tr>
          )}
          {resumen.deudas.map((d) => (
            <FilaDeuda
              key={`${d.deId}-${d.aId}-${d.importe}`}
              deuda={d}
              grupoId={grupo.id}
              nombre={nombre}
            />
          ))}
        </tbody>
      </table>

      {resumen.pagos.length > 0 && (
        <>
          <h6 className="mt-4">Pagos registrados</h6>
          <ul className="list-group list-group-flush mb-3">
            {resumen.pagos.map((p) => (
              <li className="list-group-item px-0" key={p.id}>
                {nombre(p.deId)} le pagó {formatoPesos(p.importe)} a {nombre(p.aId)}{' '}
                <span className="text-muted small">
                  ({new Date(p.fecha).toLocaleDateString('es-AR')})
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      {Object.keys(porRubro).length > 0 && (
        <>
          <h6 className="mt-4">Gastos por rubro</h6>
          <table className="table table-sm">
            <tbody>
              {Object.entries(porRubro).map(([rubro, total]) => (
                <tr key={rubro}>
                  <td>{rubro}</td>
                  <td className="text-end">{formatoPesos(total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <div className="text-end mt-4">
        <button className="btn btn-danger" disabled={!resumen.saldado} onClick={cerrar}>
          Cerrar grupo
        </button>
        {!resumen.saldado && (
          <div className="form-text">Se habilita cuando todos los saldos están en cero.</div>
        )}
      </div>
    </>
  )
}