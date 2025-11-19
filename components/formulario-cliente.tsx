"use client"

import type React from "react"

import { useState, useEffect } from "react"
import type { Cliente, NuevoCliente } from "@/types/cliente"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface FormularioClienteProps {
  cliente: Cliente | null
  onGuardar: (datos: NuevoCliente | Partial<Cliente>) => void
  onCancelar: () => void
}

const planesMembresia = ["2 dias", "3 dias" ,"4 dias", "Libre"] as const

const preciosPorPlan: Record<string, number> = {
  "2 dias": 28000,
  "3 dias": 30000,
  "4 dias": 32000,
  Libre: 36000,
}

export function FormularioCliente({ cliente, onGuardar, onCancelar }: FormularioClienteProps) {
  const [nombre, setNombre] = useState("")
  const [apellido, setApellido] = useState("")
  const [correo, setCorreo] = useState("")
  const [telefono, setTelefono] = useState("")
  const [planMembresia, setPlanMembresia] = useState<string>("")
  const [ultimoPago, setUltimoPago] = useState("")
  const [proximoPago, setProximoPago] = useState("")
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [mostrarCalendario, setMostrarCalendario] = useState(false)

  useEffect(() => {
    if (cliente) {
      setNombre(cliente.nombre)
      setApellido(cliente.apellido)
      setCorreo(cliente.correo)
      setTelefono(cliente.telefono)
      setPlanMembresia(cliente.plan_membresia)
      setUltimoPago(cliente.ultimo_pago ? cliente.ultimo_pago.split("T")[0] : "")
      setProximoPago(cliente.proximo_pago ? cliente.proximo_pago.split("T")[0] : "")
      setMostrarCalendario(true)
    } else {
      setUltimoPago("")
      setProximoPago("")
      setMostrarCalendario(false)
    }
  }, [cliente])

  const validarFormulario = (): boolean => {
    const nuevosErrores: Record<string, string> = {}

    if (!nombre.trim()) {
      nuevosErrores.nombre = "El nombre es requerido"
    }

    if (!apellido.trim()) {
      nuevosErrores.apellido = "El apellido es requerido"
    }

    if (!correo.trim()) {
      nuevosErrores.correo = "El correo es requerido"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      nuevosErrores.correo = "El correo no es válido"
    }

    if (!telefono.trim()) {
      nuevosErrores.telefono = "El teléfono es requerido"
    }

    if (!planMembresia) {
      nuevosErrores.planMembresia = "Debes seleccionar un plan"
    }

    setErrores(nuevosErrores)
    return Object.keys(nuevosErrores).length === 0
  }

  const manejarEnvio = (e: React.FormEvent) => {
    e.preventDefault()

    if (!validarFormulario()) {
      return
    }

    const montoPago = preciosPorPlan[planMembresia] || 0

    const datos = {
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      correo: correo.trim().toLowerCase(),
      telefono: telefono.trim(),
      plan_membresia: planMembresia as Cliente["plan_membresia"],
      monto_pago: montoPago,
      ultimo_pago: ultimoPago || null,
      proximo_pago: proximoPago || null,
    }

    onGuardar(datos)
  }

  return (
    <Dialog open={true} onOpenChange={onCancelar}>
      <DialogContent className="bg-white border-gray-200 shadow-xl sm:max-w-[500px] max-h-[90vh] overflow-y-auto rounded-xl">
        <DialogHeader>
          <DialogTitle className="text-gray-900 text-2xl font-bold">
            {cliente ? "Editar Cliente" : "Agregar Nuevo Cliente"}
          </DialogTitle>
          <DialogDescription className="text-gray-600">
            {cliente ? "Actualiza la información del cliente" : "Completa los datos del nuevo cliente"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={manejarEnvio}>
          <div className="grid gap-5 py-4">
            <div className="grid gap-2">
              <Label htmlFor="nombre" className="text-gray-700 font-semibold">
                Nombre
              </Label>
              <Input
                id="nombre"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: Juan"
                className="bg-white border-gray-300 text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
              />
              {errores.nombre && <p className="text-sm text-red-600">{errores.nombre}</p>}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="apellido" className="text-gray-700 font-semibold">
                Apellido
              </Label>
              <Input
                id="apellido"
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                placeholder="Ej: Pérez"
                className="bg-white border-gray-300 text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
              />
              {errores.apellido && <p className="text-sm text-red-600">{errores.apellido}</p>}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="correo" className="text-gray-700 font-semibold">
                Correo Electrónico
              </Label>
              <Input
                id="correo"
                type="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                placeholder="Ej: juan.perez@ejemplo.com"
                className="bg-white border-gray-300 text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
              />
              {errores.correo && <p className="text-sm text-red-600">{errores.correo}</p>}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="telefono" className="text-gray-700 font-semibold">
                Número de Teléfono
              </Label>
              <Input
                id="telefono"
                type="tel"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="Ej: +52 123 456 7890"
                className="bg-white border-gray-300 text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
              />
              {errores.telefono && <p className="text-sm text-red-600">{errores.telefono}</p>}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="plan" className="text-gray-700 font-semibold">
                Plan de Membresía
              </Label>
              <Select value={planMembresia} onValueChange={setPlanMembresia}>
                <SelectTrigger className="bg-white border-gray-300 text-gray-900 focus:ring-2 focus:ring-orange-500">
                  <SelectValue placeholder="Selecciona un plan" />
                </SelectTrigger>
                <SelectContent className="bg-white border-gray-200">
                  {planesMembresia.map((plan) => (
                    <SelectItem
                      key={plan}
                      value={plan}
                      className="text-gray-900 hover:bg-orange-50 focus:bg-orange-50"
                    >
                      {plan} - ${preciosPorPlan[plan].toLocaleString("es-AR")} ARS
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errores.planMembresia && <p className="text-sm text-red-600">{errores.planMembresia}</p>}
            </div>

            {mostrarCalendario && (
              <>
                <div className="border-t border-gray-200 pt-4 mt-2">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Registro de Pagos</h3>
                  <p className="text-sm text-gray-600 mb-4">Marca las fechas de pago del cliente manualmente</p>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="ultimoPago" className="text-gray-700 font-semibold">
                    Fecha de Último Pago
                  </Label>
                  <Input
                    id="ultimoPago"
                    type="date"
                    value={ultimoPago}
                    onChange={(e) => setUltimoPago(e.target.value)}
                    className="bg-white border-gray-300 text-gray-900 focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                  <p className="text-xs text-gray-500">Selecciona la fecha del último pago realizado</p>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="proximoPago" className="text-gray-700 font-semibold">
                    Fecha de Próximo Pago
                  </Label>
                  <Input
                    id="proximoPago"
                    type="date"
                    value={proximoPago}
                    onChange={(e) => setProximoPago(e.target.value)}
                    className="bg-white border-gray-300 text-gray-900 focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                  <p className="text-xs text-gray-500">Selecciona la fecha del próximo pago esperado</p>
                </div>
              </>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onCancelar}
              className="bg-white text-gray-700 hover:bg-gray-100 border-gray-300"
            >
              Cancelar
            </Button>
            <Button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white shadow-md hover:shadow-lg transition-all">
              {cliente ? "Actualizar" : "Agregar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
