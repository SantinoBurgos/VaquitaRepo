import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import useVaquita from '../Hooks/useVaquita.jsx'
import { llamar } from '../utils/api.js'
import { RUBROS, nombreCorto } from '../utils/formato.js'

export default function GastosModif() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { grupos, modificarGasto, eliminarGasto } = useVaquita()

  const [datos, setDatos] = useState(null) 
  const [error, setError] = useState('')
  const [form, setForm] = useState({ pagadorId: '', descripcion: '', importe: '', rubro: '' })

 
  useEffect(() => {
    llamar('/gastos/' + id).then((r) => {
      if (r.ok) {
        setDatos(r)
        setForm({
          pagadorId: r.gasto.pagadorId,
          descripcion: r.gasto.descripcion,
          importe: r.gasto.importe,
          rubro: r.gasto.rubro || '',
        })
      } else {
        setError(r.error)
      }
    })
  }, [id])

  if (error || (datos && !datos.grupo.activo)) {
    return (
      <div className="text-center">
        <p>{error || 'El grupo está cerrado: el gasto ya no se puede modificar.'}</p>
        <Link to="/" className="btn btn-success btn-sm">
          Volver
        </Link>
      </div>
    )
  }

  
  const grupo = datos && grupos.find((g) => g.id === datos.grupo.id)
  if (!datos || !grupo) return <p className="text-center text-muted">Cargando...</p>

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function guardar(e) {
    e.preventDefault()
    const r = await modificarGasto({ id: datos.gasto.id, ...form })
    if (!r.ok) {
      toast.error(r.error)
      return
    }
    toast.success('Gasto modificado')
    navigate('/')
  }

  async function borrar() {
    if (!window.confirm('¿Eliminar este gasto?')) return
    const r = await eliminarGasto(datos.gasto.id)
    if (!r.ok) {
      toast.error(r.error)
      return
    }
    toast.success('Gasto eliminado')
    navigate('/')
  }

  return (
    <form className="col-md-8 mx-auto" onSubmit={guardar}>
      <h5 className="mb-3">Modificar gasto · {grupo.descripcion}</h5>
      <select
        className="form-select mb-2"
        name="pagadorId"
        aria-label="Quién pagó"
        value={form.pagadorId}
        onChange={handleChange}
      >
        {grupo.miembros.map((u) => (
          <option key={u.id} value={u.id}>
            {nombreCorto(u)}
          </option>
        ))}
      </select>
      <input
        className="form-control mb-2"
        name="descripcion"
        placeholder="Detalle"
        value={form.descripcion}
        onChange={handleChange}
      />
      <input
        type="number"
        step="0.01"
        min="0.01"
        className="form-control mb-2"
        name="importe"
        placeholder="$ 0,00"
        value={form.importe}
        onChange={handleChange}
      />
      <select
        className="form-select mb-3"
        name="rubro"
        aria-label="Rubro"
        value={form.rubro}
        onChange={handleChange}
      >
        <option value="">Sin rubro</option>
        {RUBROS.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      <div className="d-flex justify-content-between">
        <button type="button" className="btn btn-outline-danger" onClick={borrar}>
          Eliminar
        </button>
        <div>
          <Link to="/" className="btn btn-outline-secondary me-2">
            Cancelar
          </Link>
          <button type="submit" className="btn btn-success px-4">
            Guardar
          </button>
        </div>
      </div>
    </form>
  )
}