"use client"

import { useState } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { Plus } from "lucide-react"
import type { NuevoGasto } from "@/types/cliente"

interface FormularioGastosProps {
  onGastoCreado: () => void
}

export function FormularioGastos({ onGastoCreado }: FormularioGastosProps) {
  const [descripcion, setDescripcion] = useState("")
  const [monto, setMonto] = useState("")
  const [cargando, setCargando] = useState(false)
  const { toast } = useToast()
  const supabase = createBrowserClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!descripcion.trim()) {
      toast({
        title: "Error de validación",
        description: "La descripción es requerida",
        variant: "destructive",
      })
      return
    }

    const montoNumero = parseFloat(monto)
    if (isNaN(montoNumero) || montoNumero <= 0) {
      toast({
        title: "Error de validación",
        description: "El monto debe ser un número mayor a 0",
        variant: "destructive",
      })
      return
    }

    setCargando(true)

    try {
      const nuevoGasto: NuevoGasto = {
        descripcion: descripcion.trim(),
        monto: montoNumero,
      }

      const { error } = await supabase.from("gastos").insert([nuevoGasto])

      if (error) throw error

      toast({
        title: "Gasto creado",
        description: "El gasto ha sido registrado exitosamente",
      })

      // Limpiar formulario
      setDescripcion("")
      setMonto("")

      // Notificar al componente padre para actualizar la lista
      onGastoCreado()
    } catch (error) {
      console.error("[v0] Error al crear gasto:", error)
      toast({
        title: "Error",
        description: "No se pudo crear el gasto. Por favor intenta de nuevo.",
        variant: "destructive",
      })
    } finally {
      setCargando(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Nuevo Gasto
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="descripcion">Descripción</Label>
            <Input
              id="descripcion"
              type="text"
              placeholder="Ej: Compra de limpieza"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              disabled={cargando}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="monto">Monto</Label>
            <Input
              id="monto"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              disabled={cargando}
              required
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-primary hover:bg-primary/90"
            disabled={cargando}
          >
            {cargando ? "Guardando..." : "Guardar Gasto"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

