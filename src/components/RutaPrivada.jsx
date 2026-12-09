import { Navigate, Outlet } from 'react-router-dom'
import useVaquita from '../Hooks/useVaquita.jsx'

// solo deja pasar a los usuarios logueados
export default function RutaPrivada() {
  const { usuario, cargando } = useVaquita()

  if (cargando) return <p className="text-center text-muted">Cargando...</p>
  return usuario ? <Outlet /> : <Navigate to="/ingresar" replace />
}