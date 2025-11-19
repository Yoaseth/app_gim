"use client"

import { useEffect, useState } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import type { Cliente } from "@/types/cliente"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Calendar, CheckCircle, XCircle } from "lucide-react"

interface HistorialPagosClienteProps {
  cliente: Cliente | null
  abierto: boolean
  onCerrar: () => void
  onActualizar?: () => void
}

interface MesPago {
  mes: string
  mesFormateado: string
  pagado: boolean
  fechaPago?: string
  monto?: number
  pagoId?: number
}

export function HistorialPagosCliente({ cliente, abierto, onCerrar, onActualizar }: HistorialPagosClienteProps) {
  const [mesesHistorial, setMesesHistorial] = useState<MesPago[]>([])
  const [cargando, setCargando] = useState(false)
  const [dialogoConfirmacion, setDialogoConfirmacion] = useState(false)
  const [mesSeleccionado, setMesSeleccionado] = useState<MesPago | null>(null)
  const supabase = createBrowserClient()

  useEffect(() => {
    if (cliente && abierto) {
      cargarHistorialPagos()
    }
  }, [cliente, abierto])

  const cargarHistorialPagos = async () => {
    if (!cliente) return

    try {
      setCargando(true)

      // Obtener todos los pagos del cliente
      const { data: pagos, error } = await supabase
        .from("pagos")
        .select("*")
        .eq("cliente_id", cliente.id)
        .order("fecha_pago", { ascending: false })

      if (error) throw error

      // Generar lista de meses desde el registro hasta ahora
      const fechaRegistro = new Date(cliente.fecha_registro)
      const hoy = new Date()
      const meses: MesPago[] = []

      const fechaActual = new Date(fechaRegistro.getFullYear(), fechaRegistro.getMonth(), 1)
      const fechaLimite = new Date(hoy.getFullYear(), hoy.getMonth(), 1)

      while (fechaActual <= fechaLimite) {
        const mesKey = `${fechaActual.getFullYear()}-${String(fechaActual.getMonth() + 1).padStart(2, "0")}`
        const mesFormateado = fechaActual.toLocaleDateString("es-AR", { month: "long", year: "numeric" })

        // Buscar si hay un pago para este mes
        const pagoDelMes = pagos?.find((pago) => {
          const fechaPago = new Date(pago.fecha_pago)
          const mesPago = `${fechaPago.getFullYear()}-${String(fechaPago.getMonth() + 1).padStart(2, "0")}`
          return mesPago === mesKey
        })

        meses.push({
          mes: mesKey,
          mesFormateado: mesFormateado.charAt(0).toUpperCase() + mesFormateado.slice(1),
          pagado: !!pagoDelMes,
          fechaPago: pagoDelMes?.fecha_pago,
          monto: pagoDelMes?.monto,
          pagoId: pagoDelMes?.id,
        })

        fechaActual.setMonth(fechaActual.getMonth() + 1)
      }

      // Invertir para mostrar los más recientes primero
      setMesesHistorial(meses.reverse())
    } catch (error) {
      console.error("[v0] Error al cargar historial de pagos:", error)
    } finally {
      setCargando(false)
    }
  }

  const manejarDobleClick = (mes: MesPago) => {
    setMesSeleccionado(mes)
    setDialogoConfirmacion(true)
  }

  const cambiarEstadoMes = async () => {
    if (!mesSeleccionado || !cliente) return

    try {
      if (mesSeleccionado.pagado) {
        // Cambiar de Pagado a Impago - eliminar el pago
        if (mesSeleccionado.pagoId) {
          const { error } = await supabase.from("pagos").delete().eq("id", mesSeleccionado.pagoId)

          if (error) throw error
        }
      } else {
        // Cambiar de Impago a Pagado - registrar el pago
        const [anio, mes] = mesSeleccionado.mes.split("-")
        const fechaPago = new Date(Number.parseInt(anio), Number.parseInt(mes) - 1, 1)

        // Obtener el monto según el plan del cliente
        const montoPorPlan: { [key: string]: number } = {
          "2 dias": 28000,
          "3 dias": 30000,
          "4 dias": 32000,
          "Libre": 36000
        }
        const monto = montoPorPlan[cliente.plan_membresia] || 15000

        const { error } = await supabase.from("pagos").insert({
          cliente_id: cliente.id,
          monto: monto,
          fecha_pago: fechaPago.toISOString(),
          plan_membresia: cliente.plan_membresia || "Libre",
        })

        if (error) throw error
      }

      // Recargar el historial
      await cargarHistorialPagos()

      // Actualizar la lista de clientes
      if (onActualizar) {
        onActualizar()
      }
    } catch (error) {
      console.error("[v0] Error al cambiar estado del mes:", error)
      alert("Error al cambiar el estado del mes. Por favor, intenta de nuevo.")
    } finally {
      setDialogoConfirmacion(false)
      setMesSeleccionado(null)
    }
  }

  if (!cliente) return null

  const mesesPagados = mesesHistorial.filter((m) => m.pagado).length
  const mesesImpagos = mesesHistorial.filter((m) => !m.pagado).length

  return (
    <>
      <Dialog open={abierto} onOpenChange={onCerrar}>
        <DialogContent className="bg-card border-border max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-foreground text-2xl">
              Historial de Pagos - {cliente.nombre} {cliente.apellido}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Registro completo de pagos mensuales desde {new Date(cliente.fecha_registro).toLocaleDateString("es-AR")}
              <br />
              <span className="text-xs">Haz doble clic en cualquier mes para cambiar su estado</span>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Resumen */}
            <div className="grid grid-cols-3 gap-4">
              <Card className="bg-secondary border-border">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <Calendar className="h-8 w-8 mx-auto mb-2 text-primary" />
                    <p className="text-2xl font-bold text-foreground">{mesesHistorial.length}</p>
                    <p className="text-sm text-muted-foreground">Total Meses</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-secondary border-border">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-600" />
                    <p className="text-2xl font-bold text-foreground">{mesesPagados}</p>
                    <p className="text-sm text-muted-foreground">Meses Pagos</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-secondary border-border">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <XCircle className="h-8 w-8 mx-auto mb-2 text-red-600" />
                    <p className="text-2xl font-bold text-foreground">{mesesImpagos}</p>
                    <p className="text-sm text-muted-foreground">Meses Impagos</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Lista de meses */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-foreground">Detalle Mensual</h3>
              {cargando ? (
                <div className="text-center py-8">
                  <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
                  <p className="mt-4 text-muted-foreground">Cargando historial...</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {mesesHistorial.map((mes) => (
                    <Card
                      key={mes.mes}
                      className={`border-2 cursor-pointer transition-all hover:shadow-md ${mes.pagado
                        ? "bg-green-50 border-green-200 hover:border-green-300"
                        : "bg-red-50 border-red-200 hover:border-red-300"
                        }`}
                      onDoubleClick={() => manejarDobleClick(mes)}
                    >
                      <CardContent className="py-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {mes.pagado ? (
                              <CheckCircle className="h-5 w-5 text-green-600" />
                            ) : (
                              <XCircle className="h-5 w-5 text-red-600" />
                            )}
                            <div>
                              <p className="font-semibold text-foreground">{mes.mesFormateado}</p>
                              {mes.pagado && mes.fechaPago && (
                                <p className="text-sm text-muted-foreground">
                                  Pagado el {new Date(mes.fechaPago).toLocaleDateString("es-AR")}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge
                              className={
                                mes.pagado
                                  ? "bg-green-600 hover:bg-green-700 text-white"
                                  : "bg-red-600 hover:bg-red-700 text-white"
                              }
                            >
                              {mes.pagado ? "Pagado" : "Impago"}
                            </Badge>
                            {mes.pagado && mes.monto && (
                              <p className="text-sm font-medium text-foreground mt-1">
                                ${mes.monto.toLocaleString("es-AR")} ARS
                              </p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={dialogoConfirmacion} onOpenChange={setDialogoConfirmacion}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Confirmar Cambio de Estado</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              ¿Estás seguro de que deseas cambiar el estado de{" "}
              <span className="font-semibold">{mesSeleccionado?.mesFormateado}</span> de{" "}
              <span className={mesSeleccionado?.pagado ? "text-green-600 font-semibold" : "text-red-600 font-semibold"}>
                {mesSeleccionado?.pagado ? "Pagado" : "Impago"}
              </span>{" "}
              a{" "}
              <span
                className={!mesSeleccionado?.pagado ? "text-green-600 font-semibold" : "text-red-600 font-semibold"}
              >
                {!mesSeleccionado?.pagado ? "Pagado" : "Impago"}
              </span>
              ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-secondary text-foreground hover:bg-secondary/80">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction onClick={cambiarEstadoMes} className="bg-primary text-white hover:bg-primary/90">
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
