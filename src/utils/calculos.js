
const TOLERANCIA = 0.05

export function redondear(n) {
  return Math.round(n * 100) / 100
}

// CUADRO 1: cuánto gastó cada integrante y cuál es su saldo
// saldo = lo que gastó - lo que le toca pagar + pagos que hizo - pagos que recibió
export function calcularSaldos(miembros, gastos, pagos) {
  const total = gastos.reduce((acc, g) => acc + g.importe, 0)
  const cuota = total / miembros.length

  const filas = miembros.map((id) => {
    const gastado = gastos.filter((g) => g.pagadorId === id).reduce((a, g) => a + g.importe, 0)
    const pagado = pagos.filter((p) => p.deId === id).reduce((a, p) => a + p.importe, 0)
    const recibido = pagos.filter((p) => p.aId === id).reduce((a, p) => a + p.importe, 0)
    return {
      id,
      totalGastos: redondear(gastado),
      saldo: redondear(gastado - cuota + pagado - recibido),
    }
  })

  return { filas, total: redondear(total), cuota: redondear(cuota) }
}

// quién le debe a quién.
// Los que tienen saldo negativo (deudores) le pagan a los de saldo positivo (acreedores)
export function calcularDeudas(filas) {
  const deudores = filas.filter((f) => f.saldo < -TOLERANCIA).map((f) => ({ id: f.id, resto: -f.saldo }))
  const acreedores = filas.filter((f) => f.saldo > TOLERANCIA).map((f) => ({ id: f.id, resto: f.saldo }))
  const deudas = []

  deudores.forEach((d) => {
    acreedores.forEach((a) => {
      const monto = Math.min(d.resto, a.resto)
      if (monto > TOLERANCIA) {
        deudas.push({ deId: d.id, aId: a.id, importe: redondear(monto) })
        d.resto -= monto
        a.resto -= monto
      }
    })
  })

  return deudas
}

// Se puede cerrar el grupo solo si todos los saldos están en cero
export function estaSaldado(filas) {
  return filas.every((f) => Math.abs(f.saldo) <= TOLERANCIA)
}