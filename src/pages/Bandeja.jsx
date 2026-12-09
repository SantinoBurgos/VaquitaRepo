import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { llamar } from '../utils/api.js'

// Bandeja de mails SIMULADA:
export default function Bandeja() {
  const [mails, setMails] = useState(null)

  useEffect(() => {
    llamar('/bandeja').then((r) => setMails(r.ok ? r.mails : []))
  }, [])

  return (
    <div>
      <h5>Bandeja de mails (simulada)</h5>
      <p className="text-muted small">
        En una aplicación con envío real, estos mails llegarían al correo de cada usuario. Acá se
        guardan en la base de datos para poder probar los links.
      </p>

      {mails === null && <p className="text-muted">Cargando...</p>}
      {mails && mails.length === 0 && (
        <div className="alert alert-secondary">No hay mails todavía</div>
      )}

      {mails &&
        mails.map((m) => (
          <div className="card mb-2" key={m.id}>
            <div className="card-body">
              <div className="small text-muted">
                Para: {m.para} · {new Date(m.fecha).toLocaleString('es-AR')}
              </div>
              <h6 className="mt-1">{m.asunto}</h6>
              <p className="mb-2">{m.texto}</p>
              <Link to={m.link} className="btn btn-success btn-sm">
                Abrir link
              </Link>
            </div>
          </div>
        ))}
    </div>
  )
}