import { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { QRCodeSVG } from 'qrcode.react'
import useVaquita from '../Hooks/useVaquita.jsx'
import { nombreCompleto } from '../utils/formato.js'

function TarjetaGrupo({ grupo }) {
  const { usuario, invitarPorMail } = useVaquita()
  const [mail, setMail] = useState('')
  const [verQR, setVerQR] = useState(false)

  const esAdmin = grupo.adminId === usuario.id
 
  const urlQR = `${window.location.origin}/unirse/${grupo.id}`

  async function invitar(e) {
    e.preventDefault()
    const r = await invitarPorMail(grupo.id, mail)
    if (!r.ok) {
      toast.error(r.error)
      return
    }
    toast.success('Invitación enviada (mirá la Bandeja)')
    setMail('')
  }

  return (
    <div className="card mb-3">
      <div className="card-body">
        <div className="d-flex justify-content-between">
          <h6 className="mb-1">{grupo.descripcion}</h6>
          <span className={'badge ' + (grupo.activo ? 'bg-success' : 'bg-secondary')}>
            {grupo.activo ? 'Activo' : 'Cerrado'}
          </span>
        </div>
        <ul className="small mb-2">
          {grupo.miembros.map((u) => (
            <li key={u.id}>
              {nombreCompleto(u)}
              {u.id === grupo.adminId ? ' · administrador' : ''}
            </li>
          ))}
        </ul>

        {esAdmin && grupo.activo && (
          <>
            <form className="input-group input-group-sm mb-2" onSubmit={invitar}>
              <input
                type="email"
                className="form-control"
                placeholder="Mail del nuevo integrante"
                value={mail}
                onChange={(e) => setMail(e.target.value)}
              />
              <button className="btn btn-success" type="submit">
                Invitar por mail
              </button>
            </form>
            <button className="btn btn-outline-success btn-sm" onClick={() => setVerQR(!verQR)}>
              {verQR ? 'Ocultar QR' : 'Generar QR'}
            </button>
            {verQR && (
              <div className="mt-3">
                <div className="qr-box">
                  <QRCodeSVG value={urlQR} size={160} />
                </div>
                <div className="small text-muted mt-1 text-break">{urlQR}</div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default function Grupos() {
  const { grupos, cargarGrupos, crearGrupo } = useVaquita()
  const [descripcion, setDescripcion] = useState('')

  
  useEffect(() => {
    cargarGrupos()
  }, [cargarGrupos])

  async function handleSubmit(e) {
    e.preventDefault()
    const r = await crearGrupo(descripcion)
    if (!r.ok) {
      toast.error(r.error)
      return
    }
    toast.success('Grupo creado')
    setDescripcion('')
  }

  return (
    <>
      <form className="input-group mb-4" onSubmit={handleSubmit}>
        <input
          className="form-control"
          placeholder="Descripción del nuevo grupo (ej: Mendoza 2025)"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
        />
        <button className="btn btn-success" type="submit">
          Crear grupo
        </button>
      </form>

      {grupos.length === 0 && (
        <div className="alert alert-secondary">Todavía no pertenecés a ningún grupo</div>
      )}
      {grupos.map((g) => (
        <TarjetaGrupo key={g.id} grupo={g} />
      ))}
    </>
  )
}