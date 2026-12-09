import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import useVaquita from '../Hooks/useVaquita.jsx'
import FormGasto from '../components/FormGasto.jsx'
import ListaGastos from '../components/ListaGastos.jsx'
import Saldos from '../components/Saldos.jsx'

// Vista del último grupo en que se trabajó
export default function Inicio() {
  const { gruposActivos, grupoActual, cargandoGrupos, seleccionarGrupo, actualizar } = useVaquita()
  const [vista, setVista] = useState('gastos')

  
  useEffect(() => {
    actualizar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function cambiarVista(nueva) {
    setVista(nueva)
    actualizar()
  }

  if (cargandoGrupos) return <p className="text-center text-muted">Cargando...</p>

  if (!grupoActual) {
    return (
      <div className="alert alert-info">
        No tenés grupos activos. <Link to="/grupos">Creá uno</Link> o pedile a un administrador
        que te invite.
      </div>
    )
  }

  return (
    <>
      <div className="row g-2 mb-3 align-items-center">
        <div className="col-md-6">
          <select
            className="form-select"
            aria-label="Grupo"
            value={grupoActual.id}
            onChange={(e) => seleccionarGrupo(Number(e.target.value))}
          >
            {gruposActivos.map((g) => (
              <option key={g.id} value={g.id}>
                {g.descripcion}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-6 text-md-end text-muted small">
          {grupoActual.miembros.length} integrante(s)
        </div>
      </div>

      <ul className="nav nav-tabs mb-3">
        <li className="nav-item">
          <button
            className={'nav-link' + (vista === 'gastos' ? ' active' : '')}
            onClick={() => cambiarVista('gastos')}
          >
            Gastos
          </button>
        </li>
        <li className="nav-item">
          <button
            className={'nav-link' + (vista === 'saldos' ? ' active' : '')}
            onClick={() => cambiarVista('saldos')}
          >
            Saldos
          </button>
        </li>
      </ul>

      {vista === 'gastos' ? (
        <>
          <FormGasto key={grupoActual.id} grupo={grupoActual} />
          <ListaGastos grupo={grupoActual} />
        </>
      ) : (
        <Saldos grupo={grupoActual} />
      )}
    </>
  )
}