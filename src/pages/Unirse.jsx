import { useState, useEffect, useRef } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import useVaquita from '../Hooks/useVaquita.jsx'


export default function Unirse() {
  const { grupoId } = useParams()
  const [params] = useSearchParams()
  const token = params.get('t')
  const { usuario, cargando, unirseAGrupo, unirseConToken } = useVaquita()
  const [resultado, setResultado] = useState(null)

  const intento = useRef(null)

  useEffect(() => {
    if (cargando) return
    if (!token && !usuario) return 
    const clave = token ? `t-${token}` : `q-${grupoId}`
    if (intento.current === clave) return
    intento.current = clave

    const accion = token ? unirseConToken(token) : unirseAGrupo(grupoId)
    accion.then(setResultado)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cargando, usuario, token, grupoId])

  if (resultado && !resultado.ok) {
    return <div className="alert alert-danger">{resultado.error}</div>
  }

  if (resultado && resultado.ok) {
    return (
      <div className="alert alert-success">
        ¡Listo! Ya sos integrante del grupo <strong>{resultado.grupo.descripcion}</strong>.{' '}
        <Link to="/">Ir a los gastos</Link>
      </div>
    )
  }

  if (token || usuario || cargando) return <p className="text-center">Sumándote al grupo...</p>

  return (
    <div className="alert alert-info">
      Para sumarte al grupo tenés que ingresar. <Link to="/ingresar">Ingresar</Link> o{' '}
      <Link to="/registro">registrarte</Link>, y después volvé a abrir el QR o el link.
    </div>
  )
}