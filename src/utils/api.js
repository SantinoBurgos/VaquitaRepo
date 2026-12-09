// Dirección de la API (el backend de Node/Express).
// En Vercel viene de la variable VITE_API_URL; en local usa el mismo host de la página.
const API = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:3001/api`
const CLAVE = 'vaq_token'

// El código de sesión de este dispositivo se guarda en el navegador
export const leerToken = () => localStorage.getItem(CLAVE)
export const guardarToken = (token) => localStorage.setItem(CLAVE, token)
export const borrarToken = () => localStorage.removeItem(CLAVE)

// Llama a la API y devuelve siempre un objeto { ok, ... }
export async function llamar(ruta, metodo = 'GET', datos) {
  const token = leerToken()
  try {
    const r = await fetch(API + ruta, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: datos ? JSON.stringify(datos) : undefined,
    })
    return await r.json()
  } catch {
    return { ok: false, error: 'No se pudo conectar con el servidor' }
  }
}