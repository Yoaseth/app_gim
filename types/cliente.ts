export interface Cliente {
  id: string
  nombre: string
  apellido: string
  correo: string
  telefono: string
  plan_membresia: "Libre" | "4 dias" | "3 dias" | "2 dias"
  fecha_registro: string
  activo: boolean
  ultimo_pago: string | null
  proximo_pago: string | null
  monto_pago: number
  mes_actual_pagado: boolean
  mes_pago: string | null
  de_baja?: boolean
}

export type NuevoCliente = Omit<
  Cliente,
  "id" | "fecha_registro" | "activo" | "ultimo_pago" | "proximo_pago" | "mes_actual_pagado" | "mes_pago" | "monto_pago"
>

export type EstadoMembresia = "pagada" | "pendiente" | "atrasada" | "de_baja"

export interface EstadoMembresiaInfo {
  estado: EstadoMembresia
  mensaje: string
  color: string
}

export interface Pago {
  id: string
  cliente_id: string
  monto: number
  fecha_pago: string
  plan_membresia: string
  notas: string | null
}

export interface Gasto {
  id: string
  descripcion: string
  monto: number
  fecha: string
  creado_por: string | null
}

export type NuevoGasto = Omit<Gasto, "id" | "fecha" | "creado_por">
