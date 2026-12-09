import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import useVaquita from '../Hooks/useVaquita.jsx'


export default function Ingresar() {
  const { token } = useParams()
  const { ingresarConToken, solicitarIngreso } = useVaquita()
  const navigate = useNavigate()
  const [mail, setMail] = useState('')
  const [error, setError] = useState('')
  const tokenUsado = useRef(null)

  useEffect(() => {
    if (!token || tokenUsado.current === token) return
    tokenUsado.current = token
    ingresarConToken(token).then((r) => {
      if (r.ok) {
        toast.success(`¡Hola ${r.usuario.nombre}! Ya estás logueado`, { toastId: 'login' })
        navigate('/', { replace: true })
      } else {
        setError(r.error)
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  async function handleSubmit(e) {
    e.preventDefault()
    const r = await solicitarIngreso(mail)
    if (!r.ok) {
      toast.error(r.error)
      return
    }
    toast.success('Te enviamos un mail con el link de ingreso')
    navigate('/bandeja')
  }

  if (token) {
    return error ? (
      <div className="alert alert-danger">{error}</div>
    ) : (
      <p className="text-center">Ingresando...</p>
    )
  }

  return (
    <form className="col-md-6 mx-auto" onSubmit={handleSubmit}>
      <h5 className="mb-3">Ingresar</h5>
      <input
        type="email"
        className="form-control mb-3"
        placeholder="Tu mail"
        value={mail}
        onChange={(e) => setMail(e.target.value)}
      />
      <div className="d-flex justify-content-between align-items-center">
        <Link to="/registro">¿No tenés usuario? Registrate</Link>
        <button type="submit" className="btn btn-success px-4">
          Enviarme el link
        </button>
      </div>
    </form>
  )
}