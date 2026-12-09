import { NavLink, useNavigate } from 'react-router-dom'
import useVaquita from '../Hooks/useVaquita.jsx'

export default function Navegacion() {
  const { usuario, salir } = useVaquita()
  const navigate = useNavigate()

  async function handleSalir() {
    await salir()
    navigate('/ingresar')
  }

  return (
    <nav className="navbar navbar-expand flex-wrap bg-success px-3 mb-3" data-bs-theme="dark">
      <span className="navbar-brand fw-bold">🐮 Vaquita</span>
      <ul className="navbar-nav me-auto">
        {usuario && (
          <>
            <li className="nav-item">
              <NavLink className="nav-link" to="/" end>
                Gastos
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/grupos">
                Grupos
              </NavLink>
            </li>
          </>
        )}
        <li className="nav-item">
          <NavLink className="nav-link" to="/bandeja">
            Bandeja
          </NavLink>
        </li>
      </ul>
      <ul className="navbar-nav ms-auto align-items-center">
        {usuario ? (
          <>
            <li className="nav-item text-white me-2">👤 {usuario.apodo}</li>
            <li className="nav-item">
              <button className="btn btn-outline-light btn-sm" onClick={handleSalir}>
                Salir
              </button>
            </li>
          </>
        ) : (
          <>
            <li className="nav-item">
              <NavLink className="nav-link" to="/ingresar">
                Ingresar
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/registro">
                Registrarse
              </NavLink>
            </li>
          </>
        )}
      </ul>
    </nav>
  )
}