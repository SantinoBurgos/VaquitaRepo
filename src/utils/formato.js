export const RUBROS = [
  'Combustible',
  'Alimentos',
  'Alojamiento',
  'Transporte',
  'Entretenimiento',
  'Otros',
]

// 105000 -> 105.000$
export function formatoPesos(n) {
  return n.toLocaleString('es-AR', { maximumFractionDigits: 2 }) + '$'
}

// 46650 -> +46.650$ | -25950 -> -25.950$
export function formatoSaldo(n) {
  const texto = formatoPesos(Math.abs(n))
  if (n > 0) return '+' + texto
  if (n < 0) return '-' + texto
  return texto
}

export function nuevoId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

export function nombreCorto(u) {
  return u ? u.apodo || u.nombre : '?'
}

export function nombreCompleto(u) {
  return u ? `${u.apellido}, ${u.nombre} (${u.apodo})` : '?'
}