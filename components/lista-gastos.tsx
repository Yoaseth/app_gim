"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { Gasto } from "@/types/cliente"
import { Receipt, Trash2 } from "lucide-react"

interface ListaGastosProps {
  gastos: Gasto[]
  cargando: boolean
  onEliminar?: (gastoId: string) => void
}

export function ListaGastos({ gastos, cargando, onEliminar }: ListaGastosProps) {
  const formatearMoneda = (monto: number) => {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
    }).format(monto)
  }

  const formatearFecha = (fecha: string) => {
    return new Date(fecha).toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (cargando) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Gastos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-foreground/70 text-center py-4">Cargando gastos...</p>
        </CardContent>
      </Card>
    )
  }

  if (gastos.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Gastos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-foreground/70 text-center py-4">No hay gastos registrados aún</p>
        </CardContent>
      </Card>
    )
  }

  const totalGastos = gastos.reduce((sum, gasto) => sum + Number(gasto.monto), 0)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Gastos
          </CardTitle>
          <div className="text-right">
            <p className="text-sm text-foreground/70">Total</p>
            <p className="text-xl font-bold text-foreground">{formatearMoneda(totalGastos)}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
          {gastos.map((gasto) => (
            <div
              key={gasto.id}
              className="flex items-start justify-between bg-muted/30 p-4 rounded-lg border border-border"
            >
              <div className="flex-1">
                <p className="font-medium text-foreground">{gasto.descripcion}</p>
                <p className="text-sm text-foreground/70 mt-1">
                  {formatearFecha(gasto.fecha)}
                  {gasto.creado_por && ` • ${gasto.creado_por}`}
                </p>
              </div>
              <div className="ml-4 flex items-center gap-3">
                <p className="font-semibold text-red-600 text-lg">
                  {formatearMoneda(Number(gasto.monto))}
                </p>
                {onEliminar && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEliminar(gasto.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

