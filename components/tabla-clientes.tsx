"use client"

import { useEffect, useMemo, useState } from "react"
import type { Cliente } from "@/types/cliente"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Pencil, Trash2, CheckCircle, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { calcularEstadoMembresia, formatearFecha } from "@/lib/utils/estado-membresia"
import { HistorialPagosCliente } from "@/components/historial-pagos-cliente"

interface TablaClientesProps {
  clientes: Cliente[]
  cargando: boolean
  onEditar: (cliente: Cliente) => void
  onEliminar: (id: string) => void
  onReactivar?: (id: string) => void
  onConfirmarPago: (id: string) => void
  onCambiarEstado?: (id: string, nuevoEstado: "al_dia" | "impago" | "de_baja") => void
  onActualizarLista?: () => void
}

type ItemPaginacion =
  | { tipo: "pagina"; pagina: number }
  | { tipo: "elipsis"; clave: "inicio" | "fin" }

const generarItemsPaginacion = (totalPaginas: number, paginaActual: number): ItemPaginacion[] => {
  if (totalPaginas <= 7) {
    return Array.from({ length: totalPaginas }, (_, index) => ({
      tipo: "pagina",
      pagina: index + 1,
    }))
  }

  const items: ItemPaginacion[] = []
  const mostrarPrimerasPaginas = paginaActual <= 4
  const mostrarUltimasPaginas = paginaActual >= totalPaginas - 3

  items.push({ tipo: "pagina", pagina: 1 })

  if (!mostrarPrimerasPaginas && !mostrarUltimasPaginas) {
    items.push({ tipo: "elipsis", clave: "inicio" })
    items.push({ tipo: "pagina", pagina: paginaActual - 1 })
    items.push({ tipo: "pagina", pagina: paginaActual })
    items.push({ tipo: "pagina", pagina: paginaActual + 1 })
    items.push({ tipo: "elipsis", clave: "fin" })
  } else if (mostrarPrimerasPaginas) {
    for (let pagina = 2; pagina <= 5; pagina++) {
      items.push({ tipo: "pagina", pagina })
    }
    items.push({ tipo: "elipsis", clave: "fin" })
  } else if (mostrarUltimasPaginas) {
    items.push({ tipo: "elipsis", clave: "inicio" })
    for (let pagina = totalPaginas - 4; pagina < totalPaginas; pagina++) {
      items.push({ tipo: "pagina", pagina })
    }
  }

  items.push({ tipo: "pagina", pagina: totalPaginas })

  return items
}

const obtenerColorPlan = (plan: string) => {
  switch (plan) {
    case "Libre":
      return "bg-blue-600 hover:bg-blue-700 text-white"
    case "4 dias":
      return "bg-purple-600 hover:bg-purple-700 text-white"
    case "3 dias":
      return "bg-indigo-600 hover:bg-indigo-700 text-white"
    case "2 dias":
      return "bg-teal-600 hover:bg-teal-700 text-white"
    default:
      return "bg-gray-600 hover:bg-gray-700 text-white"
  }
}

const formatearPlanParaMostrar = (plan: string): string => {
  const map: Record<string, string> = {
    "2 dias": "2 días",
    "3 dias": "3 días",
    "4 dias": "4 días",
    Libre: "Libre",
  }
  return map[plan] || plan
}

export function TablaClientes({
  clientes,
  cargando,
  onEditar,
  onEliminar,
  onReactivar,
  onConfirmarPago,
  onCambiarEstado,
  onActualizarLista,
}: TablaClientesProps) {
  const [clienteCambiarEstado, setClienteCambiarEstado] = useState<Cliente | null>(null)
  const [dialogoEstadoAbierto, setDialogoEstadoAbierto] = useState(false)
  const [estadoSeleccionado, setEstadoSeleccionado] = useState<"al_dia" | "impago" | "de_baja" | null>(null)
  const [clienteHistorial, setClienteHistorial] = useState<Cliente | null>(null)
  const [historialAbierto, setHistorialAbierto] = useState(false)
  const [paginaActual, setPaginaActual] = useState(1)
  const clientesPorPagina = 10

  useEffect(() => {
    setPaginaActual((pagina) => {
      const total = Math.ceil(clientes.length / clientesPorPagina) || 1
      const paginaNormalizada = Math.min(Math.max(pagina, 1), total)
      return paginaNormalizada === pagina ? pagina : paginaNormalizada
    })
  }, [clientes])

  const { clientesPagina, totalPaginas, rangoInicio, rangoFin } = useMemo(() => {
    const total = Math.ceil(clientes.length / clientesPorPagina) || 1
    const paginaSanitizada = Math.min(Math.max(paginaActual, 1), total)
    const inicio = (paginaSanitizada - 1) * clientesPorPagina
    const fin = Math.min(inicio + clientesPorPagina, clientes.length)
    return {
      clientesPagina: clientes.slice(inicio, fin),
      totalPaginas: total,
      rangoInicio: clientes.length === 0 ? 0 : inicio + 1,
      rangoFin: fin,
    }
  }, [clientes, paginaActual])

  const paginaNormalizada = Math.min(paginaActual, totalPaginas)

  const itemsPaginacion = useMemo(
    () => generarItemsPaginacion(totalPaginas, paginaNormalizada),
    [totalPaginas, paginaNormalizada],
  )

  const avanzarPagina = () => {
    setPaginaActual((pagina) => Math.min(pagina + 1, totalPaginas))
  }

  const retrocederPagina = () => {
    setPaginaActual((pagina) => Math.max(pagina - 1, 1))
  }

  const handleDobleClickEstado = (cliente: Cliente) => {
    setClienteCambiarEstado(cliente)
    // Determinar el estado actual del cliente
    if (cliente.de_baja) {
      setEstadoSeleccionado("de_baja")
    } else if (cliente.mes_actual_pagado) {
      setEstadoSeleccionado("al_dia")
    } else {
      setEstadoSeleccionado("impago")
    }
    setDialogoEstadoAbierto(true)
  }

  const handleClickFila = (cliente: Cliente) => {
    setClienteHistorial(cliente)
    setHistorialAbierto(true)
  }

  const confirmarCambioEstado = () => {
    if (clienteCambiarEstado && onCambiarEstado && estadoSeleccionado) {
      onCambiarEstado(clienteCambiarEstado.id, estadoSeleccionado)
    }
    setDialogoEstadoAbierto(false)
    setClienteCambiarEstado(null)
    setEstadoSeleccionado(null)
  }

  if (cargando) {
    return (
      <div className="text-center py-12">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
        <p className="mt-4 text-foreground">Cargando clientes...</p>
      </div>
    )
  }

  if (clientes.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-foreground text-lg">No se encontraron clientes</p>
        <p className="text-muted-foreground text-sm mt-2">Agrega tu primer cliente para comenzar</p>
      </div>
    )
  }

  return (
    <>
      <div className="rounded-xl border border-gray-200 overflow-hidden bg-white shadow-md">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-100 hover:bg-gray-100 border-gray-200">
              <TableHead className="text-gray-900 font-semibold py-4">Nombre</TableHead>
              <TableHead className="text-gray-900 font-semibold py-4">Apellido</TableHead>
              <TableHead className="text-gray-900 font-semibold py-4">Correo</TableHead>
              <TableHead className="text-gray-900 font-semibold py-4">Teléfono</TableHead>
              <TableHead className="text-gray-900 font-semibold py-4">Plan</TableHead>
              <TableHead className="text-gray-900 font-semibold py-4">Monto</TableHead>
              <TableHead className="text-gray-900 font-semibold py-4">Estado</TableHead>
              <TableHead className="text-gray-900 font-semibold py-4">Próximo Pago</TableHead>
              <TableHead className="text-gray-900 font-semibold text-right py-4">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clientesPagina.map((cliente, index) => {
              const estadoInfo = calcularEstadoMembresia(cliente)

              return (
                <TableRow
                  key={cliente.id}
                  className={`border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors ${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  }`}
                  onClick={() => handleClickFila(cliente)}
                >
                  <TableCell className="font-medium text-gray-900 py-4">{cliente.nombre}</TableCell>
                  <TableCell className="text-gray-700 py-4">{cliente.apellido}</TableCell>
                  <TableCell className="text-gray-600 py-4">{cliente.correo}</TableCell>
                  <TableCell className="text-gray-600 py-4">{cliente.telefono}</TableCell>
                  <TableCell className="py-4">
                    <Badge className={`${obtenerColorPlan(cliente.plan_membresia)} shadow-sm`}>
                      {formatearPlanParaMostrar(cliente.plan_membresia)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-900 font-semibold py-4">
                    ${cliente.monto_pago?.toLocaleString("es-AR")} ARS
                  </TableCell>
                  <TableCell className="py-4">
                    <Badge
                      className={`${estadoInfo.color} cursor-pointer hover:opacity-80 transition-opacity shadow-sm`}
                      onClick={(e) => e.stopPropagation()} // Prevent row click
                      onDoubleClick={(e) => {
                        e.stopPropagation()
                        handleDobleClickEstado(cliente)
                      }}
                      title="Doble clic para cambiar estado"
                    >
                      {estadoInfo.mensaje}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-600 py-4">{formatearFecha(cliente.proximo_pago)}</TableCell>
                  <TableCell className="text-right py-4">
                    <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                      {!cliente.activo && onReactivar ? (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-green-600 hover:bg-green-600 hover:text-white transition-colors"
                              title="Reactivar cliente"
                            >
                              <RotateCcw className="h-4 w-4" />
                              <span className="sr-only">Reactivar cliente</span>
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="bg-white border-gray-200 shadow-xl">
                            <AlertDialogHeader>
                              <AlertDialogTitle className="text-gray-900">¿Reactivar cliente?</AlertDialogTitle>
                              <AlertDialogDescription className="text-gray-600">
                                Esta acción reactivará a{" "}
                                <span className="font-semibold text-gray-900">
                                  {cliente.nombre} {cliente.apellido}
                                </span>{" "}
                                en el sistema.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="bg-white text-gray-700 hover:bg-gray-100 border-gray-300">
                                Cancelar
                              </AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => {
                                  onReactivar(cliente.id)
                                  if (onActualizarLista) {
                                    onActualizarLista()
                                  }
                                }}
                                className="bg-green-600 text-white hover:bg-green-700"
                              >
                                Reactivar
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      ) : (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onConfirmarPago(cliente.id)}
                            className="text-gray-700 hover:bg-green-600 hover:text-white transition-colors"
                            title="Confirmar pago"
                            disabled={!cliente.activo}
                          >
                            <CheckCircle className="h-4 w-4" />
                            <span className="sr-only">Confirmar pago</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onEditar(cliente)}
                            className="text-gray-700 hover:bg-orange-500 hover:text-white transition-colors"
                          >
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">Editar cliente</span>
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-red-600 hover:bg-red-600 hover:text-white transition-colors"
                                disabled={!cliente.activo}
                              >
                                <Trash2 className="h-4 w-4" />
                                <span className="sr-only">Eliminar cliente</span>
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="bg-white border-gray-200 shadow-xl">
                              <AlertDialogHeader>
                                <AlertDialogTitle className="text-gray-900">¿Desactivar cliente?</AlertDialogTitle>
                                <AlertDialogDescription className="text-gray-600">
                                  Esta acción desactivará a{" "}
                                  <span className="font-semibold text-gray-900">
                                    {cliente.nombre} {cliente.apellido}
                                  </span>{" "}
                                  del sistema. Podrás reactivarlo más tarde.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="bg-white text-gray-700 hover:bg-gray-100 border-gray-300">
                                  Cancelar
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => {
                                    onEliminar(cliente.id)
                                    if (onActualizarLista) {
                                      onActualizarLista()
                                    }
                                  }}
                                  className="bg-red-600 text-white hover:bg-red-700"
                                >
                                  Desactivar
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <p className="text-sm text-gray-600">
          Mostrando {rangoInicio}-{rangoFin} de {clientes.length} clientes
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={retrocederPagina}
            disabled={paginaNormalizada === 1}
            className="flex items-center gap-1 bg-white hover:bg-gray-100 border-gray-300 text-gray-700 disabled:opacity-50"
          >
            <ChevronLeft className="h-4 w-4" />
            Anterior
          </Button>
          <div className="flex items-center gap-1">
            {itemsPaginacion.map((item) =>
              item.tipo === "elipsis" ? (
                <span key={`${item.tipo}-${item.clave}`} className="px-2 text-sm text-gray-500">
                  …
                </span>
              ) : (
                <Button
                  key={`${item.tipo}-${item.pagina}`}
                  variant={item.pagina === paginaNormalizada ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPaginaActual(item.pagina)}
                  className={
                    item.pagina === paginaNormalizada
                      ? "bg-orange-500 hover:bg-orange-600 text-white cursor-default shadow-md"
                      : "bg-white hover:bg-gray-100 border-gray-300 text-gray-700"
                  }
                  disabled={item.pagina === paginaNormalizada}
                >
                  {item.pagina}
                </Button>
              ),
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={avanzarPagina}
            disabled={paginaNormalizada === totalPaginas || clientes.length === 0}
            className="flex items-center gap-1 bg-white hover:bg-gray-100 border-gray-300 text-gray-700 disabled:opacity-50"
          >
            Siguiente
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <HistorialPagosCliente
        cliente={clienteHistorial}
        abierto={historialAbierto}
        onCerrar={() => {
          setHistorialAbierto(false)
          setClienteHistorial(null)
        }}
        onActualizar={onActualizarLista}
      />

      <AlertDialog
        open={dialogoEstadoAbierto}
        onOpenChange={(abierto) => {
          setDialogoEstadoAbierto(abierto)
          if (!abierto) {
            setEstadoSeleccionado(null)
            setClienteCambiarEstado(null)
          }
        }}
      >
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Cambiar estado de pago</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              {clienteCambiarEstado && (
                <>
                  Selecciona el nuevo estado para{" "}
                  <span className="font-semibold text-foreground">
                    {clienteCambiarEstado.nombre} {clienteCambiarEstado.apellido}
                  </span>
                  :
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4 space-y-2">
            <Button
              variant={estadoSeleccionado === "al_dia" ? "default" : "outline"}
              className={`w-full justify-start ${
                estadoSeleccionado === "al_dia"
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : "hover:bg-green-50"
              }`}
              onClick={() => setEstadoSeleccionado("al_dia")}
            >
              <Badge className="bg-green-600 hover:bg-green-700 text-white mr-2">Al día</Badge>
              Cliente al día con los pagos
            </Button>
            <Button
              variant={estadoSeleccionado === "impago" ? "default" : "outline"}
              className={`w-full justify-start ${
                estadoSeleccionado === "impago"
                  ? "bg-red-600 hover:bg-red-700 text-white"
                  : "hover:bg-red-50"
              }`}
              onClick={() => setEstadoSeleccionado("impago")}
            >
              <Badge className="bg-red-600 hover:bg-red-700 text-white mr-2">Impago</Badge>
              Cliente con pagos pendientes
            </Button>
            <Button
              variant={estadoSeleccionado === "de_baja" ? "default" : "outline"}
              className={`w-full justify-start ${
                estadoSeleccionado === "de_baja"
                  ? "bg-red-600 hover:bg-red-700 text-white"
                  : "hover:bg-red-50"
              }`}
              onClick={() => setEstadoSeleccionado("de_baja")}
            >
              <Badge className="bg-red-600 hover:bg-red-700 text-white mr-2">De baja</Badge>
              Cliente dado de baja
            </Button>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="bg-white text-gray-700 hover:bg-gray-100 border-gray-300"
              onClick={() => {
                setEstadoSeleccionado(null)
              }}
            >
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmarCambioEstado}
              className="bg-orange-500 text-white hover:bg-orange-600"
              disabled={!estadoSeleccionado}
            >
              Confirmar cambio
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}