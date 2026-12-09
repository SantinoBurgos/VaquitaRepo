import { useState, useEffect, useCallback } from 'react'
import VaquitaContext from './VaquitaContext.jsx'
import { llamar, leerToken, guardarToken, borrarToken } from '../utils/api.js'

export default function VaquitaProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  // Si este dispositivo tiene una sesión guardada, hay que preguntarle al servidor quién es
  const [cargando, setCargando] = useState(() => leerToken() !== null)
  const [grupos, setGrupos] = useState([])
  const [gruposListos, setGruposListos] = useState(false)
  const [ultimoGrupoId, setUltimoGrupoId] = useState(null)
  const [resumenCargado, setResumenCargado] = useState(null)

  // ---------- Carga de datos desde la API ----------
  // Guardan en el estado lo que respondió la API
  const aplicarGrupos = useCallback((r) => {
    if (r.ok) {
      setGrupos(r.grupos)
      setUltimoGrupoId(r.ultimoGrupoId)
      setGruposListos(true)
    }
  }, [])

  const aplicarResumen = useCallback((r) => {
    if (r.ok) setResumenCargado(r)
  }, [])

  // Piden los datos a la API y los guardan
  const cargarGrupos = useCallback(() => llamar('/grupos').then(aplicarGrupos), [aplicarGrupos])

  // Gastos, pagos, Cuadro 1 (saldos) y Cuadro 2 (deudas) de un grupo
  const cargarResumen = useCallback(
    (grupoId) => llamar(`/grupos/${grupoId}/resumen`).then(aplicarResumen),
    [aplicarResumen]
  )

  // ---------- Datos que se calculan a partir de lo cargado ----------
  const gruposActivos = grupos.filter((g) => g.activo)
  // Arranca en el último grupo en que se trabajó
  const grupoActual =
    gruposActivos.find((g) => g.id === ultimoGrupoId) || gruposActivos[0] || null
  const grupoActualId = grupoActual ? grupoActual.id : null
  const resumen =
    resumenCargado && resumenCargado.grupo.id === grupoActualId ? resumenCargado : null

  // Al abrir la app: ¿sigue valiendo la sesión de este dispositivo?
  useEffect(() => {
    if (leerToken() === null) return
    llamar('/me').then((r) => {
      if (r.ok) setUsuario(r.usuario)
      else if (r.error === 'No autorizado') borrarToken()
      setCargando(false)
    })
  }, [])

  // Cuando hay usuario, se traen sus grupos
  useEffect(() => {
    if (usuario) llamar('/grupos').then(aplicarGrupos)
  }, [usuario, aplicarGrupos])

  // Cuando cambia el grupo actual, se trae su resumen
  useEffect(() => {
    if (grupoActualId) llamar(`/grupos/${grupoActualId}/resumen`).then(aplicarResumen)
  }, [grupoActualId, aplicarResumen])

  async function actualizar() {
    await cargarGrupos()
    if (grupoActualId) await cargarResumen(grupoActualId)
  }

  // ---------- Usuarios y sesión ----------
  function guardarSesion(token, u) {
    guardarToken(token)
    setUsuario(u)
  }

  function registrarUsuario(datos) {
    return llamar('/usuarios', 'POST', datos)
  }

  function solicitarIngreso(mail) {
    return llamar('/solicitar-ingreso', 'POST', { mail })
  }

  // El link del mail trae un token: el servidor lo cambia por una sesión para este dispositivo
  async function ingresarConToken(token) {
    const r = await llamar('/ingresar/' + token, 'POST')
    if (r.ok) guardarSesion(r.sesion, r.usuario)
    return r
  }

  async function salir() {
    await llamar('/salir', 'POST')
    borrarToken()
    setUsuario(null)
    setGrupos([])
    setGruposListos(false)
    setUltimoGrupoId(null)
    setResumenCargado(null)
  }

  // ---------- Grupos ----------
  async function crearGrupo(descripcion) {
    const r = await llamar('/grupos', 'POST', { descripcion })
    if (r.ok) await cargarGrupos()
    return r
  }

  function seleccionarGrupo(grupoId) {
    setUltimoGrupoId(grupoId)
    llamar(`/grupos/${grupoId}/ultimo`, 'PUT')
  }

  function invitarPorMail(grupoId, mail) {
    return llamar(`/grupos/${grupoId}/invitar`, 'POST', { mail })
  }

  // Punto al que llega el QR: incorpora al usuario logueado al grupo
  async function unirseAGrupo(grupoId) {
    const r = await llamar(`/grupos/${grupoId}/unirse`, 'POST')
    if (r.ok) await cargarGrupos()
    return r
  }

  // Punto al que llega el link del mail: el token identifica a quien recibió la invitación
  async function unirseConToken(token) {
    const r = await llamar('/invitaciones/' + token, 'POST')
    if (r.ok) guardarSesion(r.sesion, r.usuario)
    return r
  }

  // ---------- Gastos ----------
  async function agregarGasto({ grupoId, pagadorId, descripcion, importe, rubro }) {
    const r = await llamar(`/grupos/${grupoId}/gastos`, 'POST', {
      pagadorId,
      descripcion,
      importe,
      rubro,
    })
    if (r.ok) await cargarResumen(grupoId)
    return r
  }

  async function modificarGasto({ id, pagadorId, descripcion, importe, rubro }) {
    const r = await llamar('/gastos/' + id, 'PUT', { pagadorId, descripcion, importe, rubro })
    if (r.ok && grupoActualId) await cargarResumen(grupoActualId)
    return r
  }

  async function eliminarGasto(id) {
    const r = await llamar('/gastos/' + id, 'DELETE')
    if (r.ok && grupoActualId) await cargarResumen(grupoActualId)
    return r
  }

  // ---------- Pagos entre integrantes y cierre del grupo ----------
  async function registrarPago({ grupoId, deId, aId, importe }) {
    const r = await llamar(`/grupos/${grupoId}/pagos`, 'POST', { deId, aId, importe })
    if (r.ok) await cargarResumen(grupoId)
    return r
  }

  async function cerrarGrupo(grupoId) {
    const r = await llamar(`/grupos/${grupoId}/cerrar`, 'POST')
    if (r.ok) await cargarGrupos()
    return r
  }

  return (
    <VaquitaContext.Provider
      value={{
        usuario,
        cargando,
        grupos,
        gruposActivos,
        grupoActual,
        cargandoGrupos: usuario !== null && !gruposListos,
        resumen,
        cargarGrupos,
        actualizar,
        registrarUsuario,
        solicitarIngreso,
        ingresarConToken,
        salir,
        crearGrupo,
        seleccionarGrupo,
        invitarPorMail,
        unirseAGrupo,
        unirseConToken,
        agregarGasto,
        modificarGasto,
        eliminarGasto,
        registrarPago,
        cerrarGrupo,
      }}
    >
      {children}
    </VaquitaContext.Provider>
  )
}