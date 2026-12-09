import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import useVaquita from '../Hooks/useVaquita.jsx'

export default function Registro() {
  const { registrarUsuario } = useVaquita()
  const navigate = useNavigate()
  const [form, setForm] = useState({ apellido: '', nombre: '', apodo: '', mail: '' })

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const r = await registrarUsuario(form)
    if (!r.ok) {
      toast.error(r.error)
      return
    }
    toast.success('Usuario creado. Te enviamos un mail con el link de ingreso')
    navigate('/bandeja')
  }

  return (
    <form className="col-md-8 mx-auto" onSubmit={handleSubmit}>
      <h5 className="mb-3">Alta de usuario</h5>
      <input
        className="form-control mb-2"
        name="apellido"
        placeholder="Apellido"
        value={form.apellido}
        onChange={handleChange}
      />
      <input
        className="form-control mb-2"
        name="nombre"
        placeholder="Nombre"
        value={form.nombre}
        onChange={handleChange}
      />
      <input
        className="form-control mb-2"
        name="apodo"
        placeholder="Apodo"
        value={form.apodo}
        onChange={handleChange}
      />
      <input
        type="email"
        className="form-control mb-3"
        name="mail"
        placeholder="Mail"
        value={form.mail}
        onChange={handleChange}
      />
      <div className="text-end">
        <button type="submit" className="btn btn-success px-4">
          Registrarme
        </button>
      </div>
    </form>
  )
}