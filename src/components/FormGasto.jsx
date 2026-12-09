import { useState } from 'react'
import { toast } from 'react-toastify'
import useVaquita from '../Hooks/useVaquita.jsx'
import { RUBROS, nombreCorto } from '../utils/formato.js'

export default function FormGasto({ grupo }) {
  const { usuario, agregarGasto } = useVaquita()
  const miembros = grupo.miembros

  const [form, setForm] = useState({
    pagadorId: usuario.id,
    descripcion: '',
    importe: '',
    rubro: '',
  })

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const r = await agregarGasto({ grupoId: grupo.id, ...form })
    if (!r.ok) {
      toast.error(r.error)
      return
    }
    toast.success('Gasto registrado')
    setForm({ ...form, descripcion: '', importe: '', rubro: '' })
  }

  return (
    <form className="row g-2 mb-4" onSubmit={handleSubmit}>
      <div className="col-md-3">
        <select
          className="form-select"
          name="pagadorId"
          aria-label="Quién pagó"
          value={form.pagadorId}
          onChange={handleChange}
        >
          {miembros.map((u) => (
            <option key={u.id} value={u.id}>
              {nombreCorto(u)}
              {u.id === usuario.id ? ' (yo)' : ''}
            </option>
          ))}
        </select>
      </div>
      <div className="col-md-3">
        <input
          className="form-control"
          name="descripcion"
          placeholder="Detalle"
          value={form.descripcion}
          onChange={handleChange}
        />
      </div>
      <div className="col-md-2">
        <input
          type="number"
          step="0.01"
          min="0.01"
          className="form-control"
          name="importe"
          placeholder="$ 0,00"
          value={form.importe}
          onChange={handleChange}
        />
      </div>
      <div className="col-md-2">
        <select
          className="form-select"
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
      </div>
      <div className="col-md-2 d-grid">
        <button type="submit" className="btn btn-success">
          Agregar
        </button>
      </div>
    </form>
  )
}