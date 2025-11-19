import type { Cliente, EstadoMembresiaInfo } from "@/types/cliente"

/**
 * Calcula el estado de la membresía de un cliente basado en sus fechas de pago
 */
export function calcularEstadoMembresia(cliente: Cliente): EstadoMembresiaInfo {
  // mostrar estado "De baja"
  if (cliente.de_baja) {
    return {
      estado: "de_baja",
      mensaje: "De baja",
      color: "bg-red-600 hover:bg-red-700 text-white",
    }
  }

  // Si no tiene fechas de pago, está atrasada
  if (!cliente.ultimo_pago || !cliente.proximo_pago) {
    return {
      estado: "atrasada",
      mensaje: "Sin registro de pagos",
      color: "bg-red-600 hover:bg-red-700 text-white",
    }
  }

  const hoy = new Date()
  const mesActual = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}`

  // Si el mes_pago coincide con el mes actual y está marcado como pagado
  if (cliente.mes_actual_pagado && cliente.mes_pago === mesActual) {
    return {
      estado: "pagada",
      mensaje: "Al día",
      color: "bg-green-600 hover:bg-green-700 text-white",
    }
  }

  // Si no está pagado el mes actual, mostrar como impago
  return {
    estado: "atrasada",
    mensaje: "Impago",
    color: "bg-yellow-500 hover:bg-yellow-600 text-white",
  }
}


export function formatearFecha(fecha: string | null): string {
  if (!fecha) return "Sin fecha"

  const date = new Date(fecha)
  return date.toLocaleDateString("es-MX", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}
