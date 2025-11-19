"use client"

import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import type { Cliente, NuevoCliente } from "@/types/cliente"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Search, AlertCircle, RotateCcw, ArrowUpDown } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { TablaClientes } from "@/components/tabla-clientes"
import { FormularioCliente } from "@/components/formulario-cliente"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export function GestionClientes() {
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [clientesFiltrados, setClientesFiltrados] = useState<Cliente[]>([])
  const [busqueda, setBusqueda] = useState("")
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [clienteEditar, setClienteEditar] = useState<Cliente | null>(null)
  const [cargando, setCargando] = useState(true)
  const [tablaNoExiste, setTablaNoExiste] = useState(false)
  const [mostrarInactivos, setMostrarInactivos] = useState(false)
  const [ordenarPor, setOrdenarPor] = useState<"registro_desc" | "registro_asc" | "nombre_asc" | "nombre_desc">("registro_desc")
  const { toast } = useToast()
  const supabase = createBrowserClient()

  useEffect(() => {
    cargarClientes()
  }, [mostrarInactivos])

  useEffect(() => {
    let filtrados = clientes

    // Aplicar filtro de búsqueda
    if (busqueda.trim() !== "") {
      const busquedaLower = busqueda.toLowerCase()
      filtrados = clientes.filter(
        (cliente) =>
          cliente.nombre.toLowerCase().includes(busquedaLower) ||
          cliente.apellido.toLowerCase().includes(busquedaLower) ||
          cliente.correo.toLowerCase().includes(busquedaLower) ||
          cliente.telefono.includes(busqueda),
      )
    }

    // ordenamiento en paginación
    const clientesOrdenados = [...filtrados].sort((a, b) => {
      switch (ordenarPor) {
        case "nombre_asc":
          const nombreA = `${a.nombre} ${a.apellido}`.toLowerCase()
          const nombreB = `${b.nombre} ${b.apellido}`.toLowerCase()
          return nombreA.localeCompare(nombreB)
        case "nombre_desc":
          const nombreADesc = `${a.nombre} ${a.apellido}`.toLowerCase()
          const nombreBDesc = `${b.nombre} ${b.apellido}`.toLowerCase()
          return nombreBDesc.localeCompare(nombreADesc)
        case "registro_asc":
          // Más antiguo primero
          return new Date(a.fecha_registro).getTime() - new Date(b.fecha_registro).getTime()
        case "registro_desc":
        default:
          // Más nuevo primero (por defecto)
          return new Date(b.fecha_registro).getTime() - new Date(a.fecha_registro).getTime()
      }
    })

    setClientesFiltrados(clientesOrdenados)
  }, [busqueda, clientes, ordenarPor])

  const cargarClientes = async () => {
    try {
      setCargando(true)
      setTablaNoExiste(false)
      
      let query = supabase
        .from("clientes")
        .select("*")
      
      // Si mostrarInactivos es true, cargar solo clientes desactivados
      // Si es false, solo cargar clientes activos
      if (mostrarInactivos) {
        query = query.eq("activo", false)
      } else {
        query = query.eq("activo", true)
      }
      
      const { data, error } = await query.order("fecha_registro", { ascending: false })

      if (error) {
        if (
          error.message.includes("Could not find the table") ||
          error.message.includes("relation") ||
          error.message.includes("does not exist")
        ) {
          setTablaNoExiste(true)
          setCargando(false)
          return
        }
        throw error
      }
      setClientes(data || [])
    } catch (error) {
      console.error("[v0] Error al cargar clientes:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar los clientes",
        variant: "destructive",
      })
    } finally {
      setCargando(false)
    }
  }

  const agregarCliente = async (nuevoCliente: NuevoCliente & { ultimo_pago: string; proximo_pago: string }) => {
    try {
      // 1) Verificar si existe un cliente con el mismo correo 
      const { data: clienteExistente, error: errorBusqueda } = await supabase
        .from("clientes")
        .select("*")
        .eq("correo", nuevoCliente.correo) // cambiar si tu campo único es otro
        .maybeSingle();
  
      if (errorBusqueda) throw errorBusqueda;
  
      // Si existe y está desactivado → lo reactivamos
      if (clienteExistente && !clienteExistente.activo) {
        const { data: actualizado, error: errorUpdate } = await supabase
          .from("clientes")
          .update({
            ...nuevoCliente,
            activo: true,
            de_baja: false, // opcional: marcarlo como activo
          })
          .eq("id", clienteExistente.id)
          .select()
          .single();
  
        if (errorUpdate) throw errorUpdate;
  
        setClientes([actualizado, ...clientes]);
        setMostrarFormulario(false);
  
        toast({
          title: "Cliente reactivado",
          description: `${actualizado.nombre} ${actualizado.apellido} ha sido reactivado correctamente`,
        });
  
        return;
      }
  
      // Si existe y está activo → error normal de duplicado
      if (clienteExistente && clienteExistente.activo) {
        toast({
          title: "Error",
          description: "Ya existe un cliente con ese correo.",
          variant: "destructive",
        });
        return;
      }
  
      // Si NO existe → lo insertamos normalmente
      const { data, error } = await supabase
        .from("clientes")
        .insert([nuevoCliente])
        .select()
        .single();
  
      if (error) throw error;
  
      setClientes([data, ...clientes]);
      setMostrarFormulario(false);
  
      toast({
        title: "Cliente agregado",
        description: `${nuevoCliente.nombre} ${nuevoCliente.apellido} ha sido agregado exitosamente`,
      });
  
    } catch (error) {
      console.error("[v0] Error al agregar cliente:", error);
      toast({
        title: "Error",
        description: "No se pudo agregar el cliente",
        variant: "destructive",
      });
    }
  };
  

  const actualizarCliente = async (id: string, datosActualizados: Partial<Cliente>) => {
    try {
      const { error } = await supabase.from("clientes").update(datosActualizados).eq("id", id)
      console.log("Respuesta de actualización:", { error })
      if (error) throw error

      setClientes(clientes.map((cliente) => (cliente.id === id ? { ...cliente, ...datosActualizados } : cliente)))
      setMostrarFormulario(false)
      setClienteEditar(null)
      toast({
        title: "Cliente actualizado",
        description: "Los datos del cliente han sido actualizados exitosamente",
      })
    } catch (error) {
      console.error("[v0] Error al actualizar cliente:", error)
      toast({
        title: "Error",
        description: "No se pudo actualizar el cliente",
        variant: "destructive",
      })
    }
  }

  const eliminarCliente = async (id: string) => {
    try {
      const { error } = await supabase
        .from("clientes")
        .update({ activo: false, de_baja: true })
        .eq("id", id);
  
      if (error) throw error;
  
      // Si se muestran inactivos, remover el cliente de la lista
      // Si no se muestran inactivos, actualizar el cliente en la lista
      if (!mostrarInactivos) {
        setClientes(clientes.filter((cliente) => cliente.id !== id));
      } else {
        setClientes(
          clientes.map((cliente) =>
            cliente.id === id
              ? { ...cliente, activo: false, de_baja: true }
              : cliente
          )
        );
      }
  
      toast({
        title: "Cliente desactivado",
        description: "El cliente ha sido marcado como inactivo",
      });
    } catch (error) {
      console.error("[v0] Error al desactivar cliente:", error);
      toast({
        title: "Error",
        description: "No se pudo desactivar el cliente",
        variant: "destructive",
      });
    }
  };

  const reactivarCliente = async (id: string) => {
    try {
      const { error } = await supabase
        .from("clientes")
        .update({ activo: true, de_baja: false })
        .eq("id", id);
  
      if (error) throw error;
  
      // Actualizar el cliente en la lista
      setClientes(
        clientes.map((cliente) =>
          cliente.id === id
            ? { ...cliente, activo: true, de_baja: false }
            : cliente
        )
      );
  
      toast({
        title: "Cliente reactivado",
        description: "El cliente ha sido reactivado exitosamente",
      });
    } catch (error) {
      console.error("[v0] Error al reactivar cliente:", error);
      toast({
        title: "Error",
        description: "No se pudo reactivar el cliente",
        variant: "destructive",
      });
    }
  };
  

  const confirmarPago = async (id: string) => {
    try {
      const cliente = clientes.find((c) => c.id === id)
      if (!cliente) return

      const hoy = new Date()
      const proximoPago = new Date()
      proximoPago.setDate(proximoPago.getDate() + 30)

      const mesActual = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}`

      const { error: errorCliente } = await supabase
        .from("clientes")
        .update({
          ultimo_pago: hoy.toISOString().split("T")[0],
          proximo_pago: proximoPago.toISOString().split("T")[0],
          mes_actual_pagado: true,
          mes_pago: mesActual,
        })
        .eq("id", id)

      if (errorCliente) throw errorCliente

      const { error: errorPago } = await supabase.from("pagos").insert({
        cliente_id: id,
        monto: cliente.monto_pago,
        fecha_pago: hoy.toISOString(),
        plan_membresia: cliente.plan_membresia,
        notas: "Pago confirmado desde el sistema",
      })

      if (errorPago) throw errorPago

      setClientes(
        clientes.map((c) =>
          c.id === id
            ? {
                ...c,
                ultimo_pago: hoy.toISOString().split("T")[0],
                proximo_pago: proximoPago.toISOString().split("T")[0],
                mes_actual_pagado: true,
                mes_pago: mesActual,
              }
            : c,
        ),
      )

      toast({
        title: "Pago confirmado",
        description: "El pago ha sido registrado exitosamente. El cliente está al día.",
      })
    } catch (error) {
      console.error("[v0] Error al confirmar pago:", error)
      toast({
        title: "Error",
        description: "No se pudo confirmar el pago",
        variant: "destructive",
      })
    }
  }

  const cambiarEstadoPago = async (id: string, nuevoEstado: "al_dia" | "impago" | "de_baja") => {
    try {
      const hoy = new Date()
      const mesActual = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}`

      const datosActualizar: any = {
        mes_pago: mesActual,
      }

      if (nuevoEstado === "de_baja") {
        datosActualizar.de_baja = true
        datosActualizar.mes_actual_pagado = false
      } else if (nuevoEstado === "al_dia") {
        datosActualizar.de_baja = false
        datosActualizar.mes_actual_pagado = true
        const proximoPago = new Date()
        proximoPago.setDate(proximoPago.getDate() + 30)
        datosActualizar.ultimo_pago = hoy.toISOString().split("T")[0]
        datosActualizar.proximo_pago = proximoPago.toISOString().split("T")[0]
      } else {
        // impago
        datosActualizar.de_baja = false
        datosActualizar.mes_actual_pagado = false
      }

      const { error } = await supabase.from("clientes").update(datosActualizar).eq("id", id)

      if (error) throw error

      setClientes(
        clientes.map((c) =>
          c.id === id
            ? {
                ...c,
                ...datosActualizar,
              }
            : c,
        ),
      )

      const mensajesEstado: Record<typeof nuevoEstado, string> = {
        al_dia: "Al día",
        impago: "Impago",
        de_baja: "De baja",
      }

      toast({
        title: "Estado actualizado",
        description: `El estado ha sido cambiado a "${mensajesEstado[nuevoEstado]}" exitosamente`,
      })
    } catch (error) {
      console.error("[v0] Error al cambiar estado:", error)
      toast({
        title: "Error",
        description: "No se pudo cambiar el estado del cliente",
        variant: "destructive",
      })
    }
  }

  const abrirFormularioEdicion = (cliente: Cliente) => {
    setClienteEditar(cliente)
    setMostrarFormulario(true)
  }

  const cerrarFormulario = () => {
    setMostrarFormulario(false)
    setClienteEditar(null)
  }

  return (
    <div className="space-y-6">
      {tablaNoExiste && (
        <Alert variant="destructive" className="bg-destructive/10 border-destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle className="text-white">Base de datos no configurada</AlertTitle>
          <AlertDescription className="text-white/90">
            La tabla de clientes no existe en la base de datos. Por favor, ejecuta el script SQL{" "}
            <code className="bg-black/20 px-2 py-1 rounded">001_crear_tabla_clientes.sql</code> desde la sección de
            Scripts para crear la estructura de la base de datos.
          </AlertDescription>
        </Alert>
      )}

      <Card className="bg-white border-gray-200 shadow-lg rounded-xl">
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <CardTitle className="text-2xl text-gray-900">Gestión de Clientes</CardTitle>
            <Button
              onClick={() => setMostrarFormulario(true)}
              className="bg-orange-500 hover:bg-orange-600 text-white shadow-md hover:shadow-lg transition-all"
              disabled={tablaNoExiste}
            >
              <Plus className="mr-2 h-4 w-4" />
              Agregar Cliente
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-6 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Buscar por nombre, apellido, correo o teléfono..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="pl-10 bg-white border-gray-300 text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                disabled={tablaNoExiste}
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="flex items-center space-x-2">
                <Switch
                  id="mostrar-inactivos"
                  checked={mostrarInactivos}
                  onCheckedChange={setMostrarInactivos}
                  disabled={tablaNoExiste}
                />
                <Label htmlFor="mostrar-inactivos" className="cursor-pointer text-gray-700">
                  Mostrar clientes desactivados
                </Label>
              </div>
              
              <div className="flex items-center gap-2">
                <ArrowUpDown className="h-4 w-4 text-gray-400" />
                <Label htmlFor="ordenar-por" className="text-gray-700 whitespace-nowrap">
                  Ordenar por:
                </Label>
                <Select
                  value={ordenarPor}
                  onValueChange={(value: "registro_desc" | "registro_asc" | "nombre_asc" | "nombre_desc") =>
                    setOrdenarPor(value)
                  }
                  disabled={tablaNoExiste}
                >
                  <SelectTrigger id="ordenar-por" className="w-[200px] bg-white border-gray-300 text-gray-900">
                    <SelectValue placeholder="Seleccionar orden" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="registro_desc">Más recientes primero</SelectItem>
                    <SelectItem value="registro_asc">Más antiguos primero</SelectItem>
                    <SelectItem value="nombre_asc">Nombre A-Z</SelectItem>
                    <SelectItem value="nombre_desc">Nombre Z-A</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <TablaClientes
            clientes={clientesFiltrados}
            cargando={cargando}
            onEditar={abrirFormularioEdicion}
            onEliminar={eliminarCliente}
            onReactivar={reactivarCliente}
            onConfirmarPago={confirmarPago}
            onCambiarEstado={cambiarEstadoPago}
            onActualizarLista={cargarClientes}
          />
        </CardContent>
      </Card>

      {mostrarFormulario && (
        <FormularioCliente
          cliente={clienteEditar}
          onGuardar={(datos) => {
            console.log("Datos enviados al actualizar:", datos)
            if (clienteEditar) {
              actualizarCliente(clienteEditar.id, datos)
            } else {
              agregarCliente(datos as NuevoCliente & { ultimo_pago: string; proximo_pago: string })
            }
          }}
          onCancelar={cerrarFormulario}
        />
      )}
    </div>
  )
}
