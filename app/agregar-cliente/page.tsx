"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createBrowserClient } from "@/lib/supabase/client"
import type { NuevoCliente } from "@/types/cliente"

const PRECIOS_PLANES = {
  Libre: 36000,
  "4 dias": 32000,
  "3 dias": 30000,
  "2 dias": 28000,
}

export default function AgregarClientePage() {
  const router = useRouter()
  const supabase = createBrowserClient()
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [exito, setExito] = useState(false)

  const [formData, setFormData] = useState<NuevoCliente>({
    nombre: "",
    apellido: "",
    correo: "",
    telefono: "",
    plan_membresia: "Libre",
  })

  const manejarCambio = (campo: keyof NuevoCliente, valor: string) => {
    setFormData((prev) => ({ ...prev, [campo]: valor }))
    setError(null)
  }

  const manejarEnvio = async (e: React.FormEvent) => {
    e.preventDefault()
    setCargando(true)
    setError(null)

    try {
      const hoy = new Date().toISOString()
      const proximoPago = new Date()
      proximoPago.setDate(proximoPago.getDate() + 30)

      const { error: errorInsert } = await supabase.from("clientes").insert({
        ...formData,
        activo: true,
        ultimo_pago: hoy,
        proximo_pago: proximoPago.toISOString(),
        monto_pago: PRECIOS_PLANES[formData.plan_membresia],
      })

      if (errorInsert) throw errorInsert

      setExito(true)
      setTimeout(() => {
        router.push("/listado")
      }, 1500)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al agregar cliente")
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8 px-4 max-w-2xl">
        <div className="mb-6">
          <Link href="/">
            <Button variant="outline" className="gap-2 bg-white hover:bg-gray-100 border-gray-300 text-gray-700">
              <ArrowLeft className="w-4 h-4" />
              Volver al Menú
            </Button>
          </Link>
        </div>

        <header className="mb-8 text-center">
          {/* Logo de la empresa */}
          <div className="flex justify-center mb-6">
            <img src="/logo.png" alt="Squashnye Fitness Club" className="h-28 w-auto shadow-md rounded-full" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">SqueashNyE</h1>
          <p className="text-gray-600 text-lg">Agregar Nuevo Cliente</p>
        </header>

        <Card className="p-8 bg-white shadow-lg rounded-xl border border-gray-200">
          {exito && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-800 rounded-lg shadow-sm">
              Cliente agregado exitosamente. Redirigiendo...
            </div>
          )}

          {error && <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg shadow-sm">{error}</div>}

          <form onSubmit={manejarEnvio} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="nombre" className="text-gray-700 font-semibold">
                  Nombre *
                </Label>
                <Input
                  id="nombre"
                  value={formData.nombre}
                  onChange={(e) => manejarCambio("nombre", e.target.value)}
                  required
                  className="bg-white text-gray-900 border-gray-300 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                  placeholder="Ej: Juan"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="apellido" className="text-gray-700 font-semibold">
                  Apellido *
                </Label>
                <Input
                  id="apellido"
                  value={formData.apellido}
                  onChange={(e) => manejarCambio("apellido", e.target.value)}
                  required
                  className="bg-white text-gray-900 border-gray-300 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                  placeholder="Ej: Pérez"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="correo" className="text-gray-700 font-semibold">
                Correo Electrónico *
              </Label>
              <Input
                id="correo"
                type="email"
                value={formData.correo}
                onChange={(e) => manejarCambio("correo", e.target.value)}
                required
                className="bg-white text-gray-900 border-gray-300 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                placeholder="ejemplo@correo.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefono" className="text-gray-700 font-semibold">
                Teléfono *
              </Label>
              <Input
                id="telefono"
                type="tel"
                value={formData.telefono}
                onChange={(e) => manejarCambio("telefono", e.target.value)}
                required
                className="bg-white text-gray-900 border-gray-300 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                placeholder="Ej: 5551234567"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="plan" className="text-gray-700 font-semibold">
                Plan de Membresía *
              </Label>
              <Select
                value={formData.plan_membresia}
                onValueChange={(valor) => manejarCambio("plan_membresia", valor as NuevoCliente["plan_membresia"])}
              >
                <SelectTrigger className="bg-white text-gray-900 border-gray-300 focus:ring-2 focus:ring-orange-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Libre">Libre - ${PRECIOS_PLANES.Libre.toLocaleString("es-AR")} ARS/mes</SelectItem>
                  <SelectItem value="4 dias">
                    4 dias - ${PRECIOS_PLANES["4 dias"].toLocaleString("es-AR")} ARS/mes
                  </SelectItem>
                  <SelectItem value="3 dias">
                    3 dias - ${PRECIOS_PLANES["3 dias"].toLocaleString("es-AR")} ARS/mes
                  </SelectItem>
                  <SelectItem value="2 dias">
                    2 dias - ${PRECIOS_PLANES["2 dias"].toLocaleString("es-AR")} ARS/mes
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-4 pt-6">
              <Button type="submit" disabled={cargando} className="flex-1 bg-orange-500 hover:bg-orange-600 text-white shadow-md hover:shadow-lg transition-all">
                {cargando ? "Agregando..." : "Agregar Cliente"}
              </Button>
              <Link href="/" className="flex-1">
                <Button type="button" variant="outline" className="w-full bg-white hover:bg-gray-100 border-gray-300 text-gray-700">
                  Cancelar
                </Button>
              </Link>
            </div>
          </form>
        </Card>
      </div>
    </main>
  )
}
