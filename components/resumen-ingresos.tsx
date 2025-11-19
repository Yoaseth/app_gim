"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, TrendingUp, Calendar, DollarSign, ChevronDown, ChevronUp, Trash2, LogOut, TrendingDown, History, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { createBrowserClient } from "@/lib/supabase/client"
import type { Pago, Gasto } from "@/types/cliente"
import { LoginIngresos } from "@/components/login-ingresos"
import { ListaGastos } from "@/components/lista-gastos"
import { FormularioGastos } from "@/components/formulario-gastos"
import { useToast } from "@/hooks/use-toast"

interface ResumenMensual {
  mes: string
  año: number
  total: number
  cantidad_pagos: number
  pagos: PagoConCliente[]
}

interface PagoConCliente extends Pago {
  cliente_nombre: string
  cliente_apellido: string
}

interface HistorialGastosPorMes {
  mes: Date
  total_gastos: number
  cantidad_gastos: number
}

interface GastoDetalle extends Gasto {
}

interface HistorialIngresosPorMes {
  mes: Date
  total_ingresos: number
  cantidad_ingresos: number
}

interface PagoDetalle extends PagoConCliente {
}

interface ResumenMensualHistorico {
  mes: Date
  total_ingresos: number
  total_gastos: number
  ganancia_neta: number
  cantidad_ingresos: number
  cantidad_gastos: number
}

export function ResumenIngresos() {
  const [autorizado, setAutorizado] = useState(false)
  const [verificando, setVerificando] = useState(true)
  const supabase = createBrowserClient()
  const { toast } = useToast()
  const [cargando, setCargando] = useState(true)
  const [ingresoHoy, setIngresoHoy] = useState(0)
  const [pagosHoy, setPagosHoy] = useState<PagoConCliente[]>([])
  const [ingresoMesActual, setIngresoMesActual] = useState(0)
  const [resumenMensual, setResumenMensual] = useState<ResumenMensual[]>([])
  const [totalHistorico, setTotalHistorico] = useState(0)
  const [mesExpandido, setMesExpandido] = useState<string | null>(null)
  const [mostrarPagosHoy, setMostrarPagosHoy] = useState(false)
  const [pagoAEliminar, setPagoAEliminar] = useState<string | null>(null)
  const [gastos, setGastos] = useState<Gasto[]>([])
  const [cargandoGastos, setCargandoGastos] = useState(true)
  const [gastoAEliminar, setGastoAEliminar] = useState<string | null>(null)

  // Nuevos estados para las mejoras
  const [totalIngresosMesActual, setTotalIngresosMesActual] = useState(0)
  const [totalGastosMesActual, setTotalGastosMesActual] = useState(0)
  const [cargandoResumenMes, setCargandoResumenMes] = useState(true)
  const [historialGastosPorMes, setHistorialGastosPorMes] = useState<HistorialGastosPorMes[]>([])
  const [cargandoHistorialGastos, setCargandoHistorialGastos] = useState(true)
  const [mesGastosExpandido, setMesGastosExpandido] = useState<string | null>(null)
  const [detalleGastosPorMes, setDetalleGastosPorMes] = useState<{ [key: string]: GastoDetalle[] }>({})
  const [cargandoDetalleGastos, setCargandoDetalleGastos] = useState<{ [key: string]: boolean }>({})

  // Estados para historial de ingresos
  const [historialIngresosPorMes, setHistorialIngresosPorMes] = useState<HistorialIngresosPorMes[]>([])
  const [cargandoHistorialIngresos, setCargandoHistorialIngresos] = useState(true)
  const [mesIngresosExpandido, setMesIngresosExpandido] = useState<string | null>(null)
  const [detalleIngresosPorMes, setDetalleIngresosPorMes] = useState<{ [key: string]: PagoDetalle[] }>({})
  const [cargandoDetalleIngresos, setCargandoDetalleIngresos] = useState<{ [key: string]: boolean }>({})

  // Estados para resúmenes históricos de 6 meses
  const [mostrarResumenesHistoricos, setMostrarResumenesHistoricos] = useState(false)
  const [resumenesHistoricos, setResumenesHistoricos] = useState<ResumenMensualHistorico[]>([])
  const [cargandoResumenesHistoricos, setCargandoResumenesHistoricos] = useState(false)
  const [mesHistoricoExpandido, setMesHistoricoExpandido] = useState<string | null>(null)
  const [detalleIngresosHistorico, setDetalleIngresosHistorico] = useState<{ [key: string]: PagoDetalle[] }>({})
  const [detalleGastosHistorico, setDetalleGastosHistorico] = useState<{ [key: string]: GastoDetalle[] }>({})
  const [cargandoDetalleIngresosHistorico, setCargandoDetalleIngresosHistorico] = useState<{ [key: string]: boolean }>({})
  const [cargandoDetalleGastosHistorico, setCargandoDetalleGastosHistorico] = useState<{ [key: string]: boolean }>({})

  // Funciones Supabase
  const getTotalIngresosMesActual = async (): Promise<number> => {
    try {
      const { data, error } = await supabase.rpc('get_total_ingresos_mes_actual')

      if (error) {
        const mesActual = new Date().getMonth() + 1
        const añoActual = new Date().getFullYear()

        const { data: pagosData, error: queryError } = await supabase
          .from('pagos')
          .select('monto')
          .gte('fecha_pago', `${añoActual}-${String(mesActual).padStart(2, '0')}-01`)
          .lt('fecha_pago', `${añoActual}-${String(mesActual + 1).padStart(2, '0')}-01`)

        if (queryError) throw queryError

        const total = pagosData?.reduce((sum, p) => sum + Number(p.monto || 0), 0) || 0
        return total
      }

      return data || 0
    } catch (error) {
      console.error('Error al obtener total de ingresos del mes actual:', error)
      throw error
    }
  }

  const getTotalGastosMesActual = async (): Promise<number> => {
    try {
      const { data, error } = await supabase.rpc('get_total_gastos_mes_actual')

      if (error) {
        const mesActual = new Date().getMonth() + 1
        const añoActual = new Date().getFullYear()

        const { data: gastosData, error: queryError } = await supabase
          .from('gastos')
          .select('monto')
          .gte('fecha', `${añoActual}-${String(mesActual).padStart(2, '0')}-01`)
          .lt('fecha', `${añoActual}-${String(mesActual + 1).padStart(2, '0')}-01`)

        if (queryError) throw queryError

        const total = gastosData?.reduce((sum, g) => sum + Number(g.monto || 0), 0) || 0
        return total
      }

      return data || 0
    } catch (error) {
      console.error('Error al obtener total de gastos del mes actual:', error)
      throw error
    }
  }

  const getHistorialGastosPorMes = async (): Promise<HistorialGastosPorMes[]> => {
    try {
      const { data, error } = await supabase.rpc('get_historial_gastos_por_mes')

      if (error) {
        const { data: gastosData, error: queryError } = await supabase
          .from('gastos')
          .select('monto, fecha')
          .order('fecha', { ascending: false })

        if (queryError) throw queryError

        // Agrupar por mes
        const agrupados: { [key: string]: { mes: Date; total: number; cantidad: number } } = {}

        gastosData?.forEach((gasto) => {
          const fecha = new Date(gasto.fecha)
          const mesKey = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`
          const primerDiaMes = new Date(fecha.getFullYear(), fecha.getMonth(), 1)

          if (!agrupados[mesKey]) {
            agrupados[mesKey] = { mes: primerDiaMes, total: 0, cantidad: 0 }
          }

          agrupados[mesKey].total += Number(gasto.monto || 0)
          agrupados[mesKey].cantidad += 1
        })

        return Object.values(agrupados)
          .map(item => ({ mes: item.mes, total_gastos: item.total, cantidad_gastos: item.cantidad }))
          .sort((a, b) => b.mes.getTime() - a.mes.getTime())
      }

      // Si la función RPC retorna datos, formatearlos para mostrar en el componente
      if (data) {
        return data.map((item: any) => ({
          mes: new Date(item.mes),
          total_gastos: Number(item.total_gastos || 0),
          cantidad_gastos: Number(item.cantidad_gastos || 0)
        })).sort((a: HistorialGastosPorMes, b: HistorialGastosPorMes) =>
          b.mes.getTime() - a.mes.getTime()
        )
      }

      return []
    } catch (error) {
      console.error('Error al obtener historial de gastos por mes:', error)
      throw error
    }
  }

  const getGastosDetallePorMes = async (mes: Date): Promise<GastoDetalle[]> => {
    try {
      const primerDiaMes = new Date(mes.getFullYear(), mes.getMonth(), 1)
      const ultimoDiaMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0, 23, 59, 59)

      const { data, error } = await supabase
        .from('gastos')
        .select('id, descripcion, monto, fecha, creado_por')
        .gte('fecha', primerDiaMes.toISOString().split('T')[0])
        .lte('fecha', ultimoDiaMes.toISOString().split('T')[0])
        .order('fecha', { ascending: false })

      if (error) throw error

      return (data || []) as GastoDetalle[]
    } catch (error) {
      console.error('Error al obtener detalle de gastos por mes:', error)
      throw error
    }
  }

  const getHistorialIngresosPorMes = async (): Promise<HistorialIngresosPorMes[]> => {
    try {
      const { data: pagosData, error: queryError } = await supabase
        .from('pagos')
        .select('monto, fecha_pago')
        .order('fecha_pago', { ascending: false })

      if (queryError) throw queryError

      // Agrupar por mes
      const agrupados: { [key: string]: { mes: Date; total: number; cantidad: number } } = {}

      pagosData?.forEach((pago) => {
        const fecha = new Date(pago.fecha_pago)
        const mesKey = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`
        const primerDiaMes = new Date(fecha.getFullYear(), fecha.getMonth(), 1)

        if (!agrupados[mesKey]) {
          agrupados[mesKey] = { mes: primerDiaMes, total: 0, cantidad: 0 }
        }

        agrupados[mesKey].total += Number(pago.monto || 0)
        agrupados[mesKey].cantidad += 1
      })

      return Object.values(agrupados)
        .map(item => ({ mes: item.mes, total_ingresos: item.total, cantidad_ingresos: item.cantidad }))
        .sort((a, b) => b.mes.getTime() - a.mes.getTime())
    } catch (error) {
      console.error('Error al obtener historial de ingresos por mes:', error)
      throw error
    }
  }

  const getIngresosDetallePorMes = async (mes: Date): Promise<PagoDetalle[]> => {
    try {
      const primerDiaMes = new Date(mes.getFullYear(), mes.getMonth(), 1)
      const ultimoDiaMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0, 23, 59, 59)

      const { data: pagos, error } = await supabase
        .from('pagos')
        .select(`
          *,
          clientes:cliente_id (
            nombre,
            apellido
          )
        `)
        .gte('fecha_pago', primerDiaMes.toISOString().split('T')[0])
        .lte('fecha_pago', ultimoDiaMes.toISOString().split('T')[0])
        .order('fecha_pago', { ascending: false })

      if (error) throw error

      const pagosConCliente: PagoDetalle[] = (pagos || []).map((p: any) => ({
        ...p,
        cliente_nombre: p.clientes?.nombre || "Desconocido",
        cliente_apellido: p.clientes?.apellido || "",
      }))

      return pagosConCliente
    } catch (error) {
      console.error('Error al obtener detalle de ingresos por mes:', error)
      throw error
    }
  }

  const getResumenesUltimos6Meses = async (): Promise<ResumenMensualHistorico[]> => {
    try {
      setCargandoResumenesHistoricos(true)

      // Obtener últimos 6 meses 
      const meses: Date[] = []
      const hoy = new Date()
      for (let i = 0; i < 6; i++) {
        const mes = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1)
        meses.push(mes)
      }

      // Obtener todos los pagos y gastos de la base de datos
      const [pagosResult, gastosResult] = await Promise.all([
        supabase.from('pagos').select('monto, fecha_pago'),
        supabase.from('gastos').select('monto, fecha')
      ])

      if (pagosResult.error) throw pagosResult.error
      if (gastosResult.error) throw gastosResult.error

      // Calcular resúmenes por mes
      const resumenes: ResumenMensualHistorico[] = meses.map(mes => {
        const primerDiaMes = new Date(mes.getFullYear(), mes.getMonth(), 1)
        const ultimoDiaMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0, 23, 59, 59)

        // Filtrar pagos del mes
        const pagosMesArray = (pagosResult.data || []).filter(p => {
          const fecha = new Date(p.fecha_pago)
          return fecha >= primerDiaMes && fecha <= ultimoDiaMes
        })

        // Filtrar gastos del mes
        const gastosMesArray = (gastosResult.data || []).filter(g => {
          const fecha = new Date(g.fecha)
          return fecha >= primerDiaMes && fecha <= ultimoDiaMes
        })

        // Calcular totales de ingresos y gastos del mes
        const ingresosMes = pagosMesArray.reduce((sum, p) => sum + Number(p.monto || 0), 0)
        const gastosMes = gastosMesArray.reduce((sum, g) => sum + Number(g.monto || 0), 0)

        return {
          mes,
          total_ingresos: ingresosMes,
          total_gastos: gastosMes,
          ganancia_neta: ingresosMes - gastosMes,
          cantidad_ingresos: pagosMesArray.length,
          cantidad_gastos: gastosMesArray.length
        }
      })

      return resumenes.sort((a, b) => b.mes.getTime() - a.mes.getTime())
    } catch (error) {
      console.error('Error al obtener resúmenes históricos:', error)
      throw error
    } finally {
      setCargandoResumenesHistoricos(false)
    }
  }

  const cargarResumenMesActual = async () => {
    try {
      setCargandoResumenMes(true)
      const [ingresos, gastos] = await Promise.all([
        getTotalIngresosMesActual(),
        getTotalGastosMesActual()
      ])
      setTotalIngresosMesActual(ingresos)
      setTotalGastosMesActual(gastos)
    } catch (error) {
      console.error('Error al cargar resumen del mes actual:', error)
      toast({
        title: "Error",
        description: "No se pudieron cargar los datos del mes actual.",
        variant: "destructive",
      })
    } finally {
      setCargandoResumenMes(false)
    }
  }

  const cargarHistorialGastos = async () => {
    try {
      setCargandoHistorialGastos(true)
      const historial = await getHistorialGastosPorMes()
      setHistorialGastosPorMes(historial)
    } catch (error) {
      console.error('Error al cargar historial de gastos:', error)
      toast({
        title: "Error",
        description: "No se pudo cargar el historial de gastos.",
        variant: "destructive",
      })
    } finally {
      setCargandoHistorialGastos(false)
    }
  }

  const cargarDetalleGastosMes = async (mes: Date) => {
    const mesKey = `${mes.getFullYear()}-${String(mes.getMonth() + 1).padStart(2, '0')}`

    // Si ya está cargado, no volver a cargar el detalle del mes
    if (detalleGastosPorMes[mesKey]) {
      return
    }

    try {
      setCargandoDetalleGastos(prev => ({ ...prev, [mesKey]: true }))
      const detalle = await getGastosDetallePorMes(mes)
      setDetalleGastosPorMes(prev => ({ ...prev, [mesKey]: detalle }))
    } catch (error) {
      console.error('Error al cargar detalle de gastos:', error)
      toast({
        title: "Error",
        description: "No se pudo cargar el detalle de gastos.",
        variant: "destructive",
      })
    } finally {
      setCargandoDetalleGastos(prev => ({ ...prev, [mesKey]: false }))
    }
  }

  const cargarHistorialIngresos = async () => {
    try {
      setCargandoHistorialIngresos(true)
      const historial = await getHistorialIngresosPorMes()
      setHistorialIngresosPorMes(historial)
    } catch (error) {
      console.error('Error al cargar historial de ingresos:', error)
      toast({
        title: "Error",
        description: "No se pudo cargar el historial de ingresos.",
        variant: "destructive",
      })
    } finally {
      setCargandoHistorialIngresos(false)
    }
  }

  const cargarDetalleIngresosMes = async (mes: Date) => {
    const mesKey = `${mes.getFullYear()}-${String(mes.getMonth() + 1).padStart(2, '0')}`

    // Si ya está cargado, no volver a cargar el detalle del mes
    if (detalleIngresosPorMes[mesKey]) {
      return
    }

    try {
      setCargandoDetalleIngresos(prev => ({ ...prev, [mesKey]: true }))
      const detalle = await getIngresosDetallePorMes(mes)
      setDetalleIngresosPorMes(prev => ({ ...prev, [mesKey]: detalle }))
    } catch (error) {
      console.error('Error al cargar detalle de ingresos:', error)
      toast({
        title: "Error",
        description: "No se pudo cargar el detalle de ingresos.",
        variant: "destructive",
      })
    } finally {
      setCargandoDetalleIngresos(prev => ({ ...prev, [mesKey]: false }))
    }
  }

  const abrirResumenesHistoricos = async () => {
    setMostrarResumenesHistoricos(true)
    setMesHistoricoExpandido(null) // Resetear expansión de mes
    try {
      const resumenes = await getResumenesUltimos6Meses()
      setResumenesHistoricos(resumenes)
    } catch (error) {
      console.error('Error al cargar resúmenes históricos:', error)
      toast({
        title: "Error",
        description: "No se pudieron cargar los resúmenes históricos.",
        variant: "destructive",
      })
    }
  }

  const cargarDetalleHistorico = async (mes: Date) => {
    const mesKey = `${mes.getFullYear()}-${String(mes.getMonth() + 1).padStart(2, '0')}`

    // Cargar detalles solo si no están cargados
    const necesitaIngresos = !detalleIngresosHistorico[mesKey]
    const necesitaGastos = !detalleGastosHistorico[mesKey]

    if (necesitaIngresos) {
      try {
        setCargandoDetalleIngresosHistorico(prev => ({ ...prev, [mesKey]: true }))
        const detalle = await getIngresosDetallePorMes(mes)
        setDetalleIngresosHistorico(prev => ({ ...prev, [mesKey]: detalle }))
      } catch (error) {
        console.error('Error al cargar detalle de ingresos histórico:', error)
      } finally {
        setCargandoDetalleIngresosHistorico(prev => ({ ...prev, [mesKey]: false }))
      }
    }

    if (necesitaGastos) {
      try {
        setCargandoDetalleGastosHistorico(prev => ({ ...prev, [mesKey]: true }))
        const detalle = await getGastosDetallePorMes(mes)
        setDetalleGastosHistorico(prev => ({ ...prev, [mesKey]: detalle }))
      } catch (error) {
        console.error('Error al cargar detalle de gastos histórico:', error)
      } finally {
        setCargandoDetalleGastosHistorico(prev => ({ ...prev, [mesKey]: false }))
      }
    }
  }

  useEffect(() => {
    // Verificar autorización al montar el componente
    const autorizadoIngresos = localStorage.getItem("autorizado_ingresos")
    setAutorizado(autorizadoIngresos === "true")
    setVerificando(false)

    if (autorizadoIngresos === "true") {
      cargarDatos()
      cargarGastos()
      cargarResumenMesActual()
      cargarHistorialGastos()
      cargarHistorialIngresos()
    }
  }, [])

  const cargarDatos = async () => {
    try {
      setCargando(true)
      const { data: pagos, error } = await supabase
        .from("pagos")
        .select(
          `
          *,
          clientes:cliente_id (
            nombre,
            apellido
          )
        `,
        )
        .order("fecha_pago", { ascending: false })

      if (error) throw error

      if (pagos) {
        const pagosConCliente: PagoConCliente[] = pagos.map((p: any) => ({
          ...p,
          cliente_nombre: p.clientes?.nombre || "Desconocido",
          cliente_apellido: p.clientes?.apellido || "",
        }))
        calcularResumenes(pagosConCliente)
      }
    } catch (error) {
      console.error("[v0] Error al cargar pagos:", error)
    } finally {
      setCargando(false)
    }
  }

  const cargarGastos = async () => {
    try {
      setCargandoGastos(true)
      const { data, error } = await supabase
        .from("gastos")
        .select("*")
        .order("fecha", { ascending: false })

      if (error) throw error

      setGastos(data || [])
    } catch (error) {
      console.error("[v0] Error al cargar gastos:", error)
    } finally {
      setCargandoGastos(false)
    }
  }

  const calcularResumenes = (pagos: PagoConCliente[]) => {
    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)

    const mañana = new Date(hoy)
    mañana.setDate(mañana.getDate() + 1)

    const pagosDeHoy = pagos.filter((p) => {
      const fechaPago = new Date(p.fecha_pago)
      return fechaPago >= hoy && fechaPago < mañana
    })
    setPagosHoy(pagosDeHoy)
    setIngresoHoy(pagosDeHoy.reduce((sum, p) => sum + Number(p.monto), 0))

    // Ingresos del mes actual
    const mesActual = hoy.getMonth()
    const añoActual = hoy.getFullYear()
    const pagosMesActual = pagos.filter((p) => {
      const fechaPago = new Date(p.fecha_pago)
      return fechaPago.getMonth() === mesActual && fechaPago.getFullYear() === añoActual
    })
    setIngresoMesActual(pagosMesActual.reduce((sum, p) => sum + Number(p.monto), 0))

    const resumenPorMes: { [key: string]: ResumenMensual } = {}

    pagos.forEach((pago) => {
      const fecha = new Date(pago.fecha_pago)
      const mes = fecha.toLocaleString("es-AR", { month: "long" })
      const año = fecha.getFullYear()
      const clave = `${año}-${mes}`

      if (!resumenPorMes[clave]) {
        resumenPorMes[clave] = {
          mes,
          año,
          total: 0,
          cantidad_pagos: 0,
          pagos: [],
        }
      }

      resumenPorMes[clave].total += Number(pago.monto)
      resumenPorMes[clave].cantidad_pagos += 1
      resumenPorMes[clave].pagos.push(pago)
    })

    const resumen = Object.values(resumenPorMes).sort((a, b) => {
      if (a.año !== b.año) return b.año - a.año
      return new Date(`${a.mes} 1, ${a.año}`).getMonth() - new Date(`${b.mes} 1, ${b.año}`).getMonth()
    })

    setResumenMensual(resumen)
    setTotalHistorico(pagos.reduce((sum, p) => sum + Number(p.monto), 0))
  }

  const eliminarPago = async (pagoId: string) => {
    try {
      // Obtener la información del pago antes de eliminarlo
      const { data: pagoData, error: errorGet } = await supabase
        .from("pagos")
        .select("fecha_pago")
        .eq("id", pagoId)
        .single()

      if (errorGet) throw errorGet

      // Obtener el mes del pago
      const fechaPago = pagoData ? new Date(pagoData.fecha_pago) : null
      const mesKeyPago = fechaPago
        ? `${fechaPago.getFullYear()}-${String(fechaPago.getMonth() + 1).padStart(2, '0')}`
        : null

      const { error } = await supabase.from("pagos").delete().eq("id", pagoId)

      if (error) throw error

      await Promise.all([
        cargarDatos(),
        cargarResumenMesActual(),
        cargarHistorialIngresos()
      ])

      // Actualizar detalle del mes del pago 
      if (mesKeyPago) {
        // Si el mes está expandido en el resumen principal, filtrar el pago eliminado
        if (mesIngresosExpandido === mesKeyPago) {
          setDetalleIngresosPorMes(prev => {
            const nuevo = { ...prev }
            if (nuevo[mesKeyPago]) {
              nuevo[mesKeyPago] = nuevo[mesKeyPago].filter(p => p.id !== pagoId)
            }
            return nuevo
          })
        } else {
          // Si no está expandido, eliminar el detalle para forzar recarga cuando se expanda
          setDetalleIngresosPorMes(prev => {
            const nuevo = { ...prev }
            delete nuevo[mesKeyPago]
            return nuevo
          })
        }

        // Si el mes está expandido en el resumen histórico, filtrar el pago eliminado
        if (mostrarResumenesHistoricos && mesHistoricoExpandido === mesKeyPago) {
          setDetalleIngresosHistorico(prev => {
            const nuevo = { ...prev }
            if (nuevo[mesKeyPago]) {
              nuevo[mesKeyPago] = nuevo[mesKeyPago].filter(p => p.id !== pagoId)
            }
            return nuevo
          })
        } else {
          // Si no está expandido, eliminar el detalle
          setDetalleIngresosHistorico(prev => {
            const nuevo = { ...prev }
            delete nuevo[mesKeyPago]
            return nuevo
          })
        }
      }

      // Recargar resúmenes históricos 
      if (mostrarResumenesHistoricos) {
        try {
          const resumenes = await getResumenesUltimos6Meses()
          setResumenesHistoricos(resumenes)
        } catch (error) {
          console.error('Error al recargar resúmenes históricos:', error)
        }
      }

      setPagoAEliminar(null)
      toast({
        title: "Pago eliminado",
        description: "El pago ha sido eliminado exitosamente",
      })
    } catch (error) {
      console.error("[v0] Error al eliminar pago:", error)
      toast({
        title: "Error",
        description: "No se pudo eliminar el pago. Por favor intenta de nuevo.",
        variant: "destructive",
      })
    }
  }

  const eliminarGasto = async (gastoId: string) => {
    try {
      // Obtener la información del gasto antes de eliminarlo para saber el mes
      const { data: gastoData, error: errorGet } = await supabase
        .from("gastos")
        .select("fecha")
        .eq("id", gastoId)
        .single()

      if (errorGet) throw errorGet

      // Obtener el mes del gasto
      const fechaGasto = gastoData ? new Date(gastoData.fecha) : null
      const mesKeyGasto = fechaGasto
        ? `${fechaGasto.getFullYear()}-${String(fechaGasto.getMonth() + 1).padStart(2, '0')}`
        : null

      const { error } = await supabase.from("gastos").delete().eq("id", gastoId)

      if (error) throw error

      await cargarGastos()
      // Recargar resumen e historial después de eliminar el gasto
      await cargarResumenMesActual()
      await cargarHistorialGastos()

      // Actualizar detalle del mes del gasto si estaba cargado
      if (mesKeyGasto) {
        if (mesGastosExpandido === mesKeyGasto) {
          setDetalleGastosPorMes(prev => {
            const nuevo = { ...prev }
            if (nuevo[mesKeyGasto]) {
              nuevo[mesKeyGasto] = nuevo[mesKeyGasto].filter(g => g.id !== gastoId)
            }
            return nuevo
          })
        } else {
          // Si no está expandido, eliminar el detalle para forzar recarga cuando se expanda
          setDetalleGastosPorMes(prev => {
            const nuevo = { ...prev }
            delete nuevo[mesKeyGasto]
            return nuevo
          })
        }

        // Si el mes está expandido en el resumen histórico, filtrar el gasto eliminado
        if (mostrarResumenesHistoricos && mesHistoricoExpandido === mesKeyGasto) {
          setDetalleGastosHistorico(prev => {
            const nuevo = { ...prev }
            if (nuevo[mesKeyGasto]) {
              nuevo[mesKeyGasto] = nuevo[mesKeyGasto].filter(g => g.id !== gastoId)
            }
            return nuevo
          })
        } else {
          // Si no está expandido, eliminar el detalle para forzar recarga cuando se expanda
          setDetalleGastosHistorico(prev => {
            const nuevo = { ...prev }
            delete nuevo[mesKeyGasto]
            return nuevo
          })
        }
      }

      // Recargar resúmenes históricos
      if (mostrarResumenesHistoricos) {
        try {
          const resumenes = await getResumenesUltimos6Meses()
          setResumenesHistoricos(resumenes)
        } catch (error) {
          console.error('Error al recargar resúmenes históricos:', error)
        }
      }

      setGastoAEliminar(null)
      toast({
        title: "Gasto eliminado",
        description: "El gasto ha sido eliminado exitosamente",
      })
    } catch (error) {
      console.error("[v0] Error al eliminar gasto:", error)
      toast({
        title: "Error",
        description: "No se pudo eliminar el gasto. Por favor intenta de nuevo.",
        variant: "destructive",
      })
    }
  }

  const cerrarSesion = () => {
    localStorage.removeItem("autorizado_ingresos")
    setAutorizado(false)
  }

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
    })
  }

  const ListaPagos = ({ pagos }: { pagos: PagoConCliente[] }) => (
    <div className="mt-4 space-y-2 max-h-[60vh] overflow-y-auto pr-2">
      {pagos.map((pago) => (
        <div key={pago.id} className="flex items-center justify-between bg-muted/30 p-3 rounded-lg">
          <div className="flex-1">
            <p className="font-medium text-foreground">
              {pago.cliente_nombre} {pago.cliente_apellido}
            </p>
            <p className="text-sm text-foreground/70">
              {formatearFecha(pago.fecha_pago)} • {pago.plan_membresia}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <p className="font-semibold text-foreground">{formatearMoneda(Number(pago.monto))}</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPagoAEliminar(pago.id)}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  )

  // Mostrar login si no está autorizado
  if (verificando) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-foreground text-xl">Verificando acceso...</p>
      </main>
    )
  }

  if (!autorizado) {
    return <LoginIngresos />
  }

  if (cargando) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-foreground text-xl">Cargando datos...</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8 px-4">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/">
            <Button variant="outline" className="gap-2 bg-white hover:bg-gray-100 border-gray-300 text-gray-700">
              <ArrowLeft className="w-4 h-4" />
              Volver al Menú
            </Button>
          </Link>
          <Button
            variant="outline"
            onClick={cerrarSesion}
            className="gap-2 bg-white hover:bg-red-50 border-gray-300 text-red-600 hover:text-red-700"
          >
            <LogOut className="w-4 h-4" />
            Cerrar Sesión
          </Button>
        </div>

        <header className="mb-8 text-center">
          {/* Logo de la empresa */}
          <div className="flex justify-center mb-6">
            <img src="/logo.png" alt="Squashnye Fitness Club" className="h-28 w-auto shadow-md rounded-full" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">SquashNyE</h1>
          <p className="text-gray-600 text-lg">Resumen de Ingresos</p>
        </header>

        {/* Tarjeta de resumen mensual */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 bg-white shadow-lg rounded-xl border border-gray-200 hover:shadow-xl transition-shadow">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center shadow-md">
                <DollarSign className="w-7 h-7 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-600 font-medium mb-1">Total Ingresos del Mes</p>
                {cargandoResumenMes ? (
                  <p className="text-2xl font-bold text-gray-900">Cargando...</p>
                ) : (
                  <p className="text-3xl font-bold text-gray-900">{formatearMoneda(totalIngresosMesActual)}</p>
                )}
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-white shadow-lg rounded-xl border border-gray-200 hover:shadow-xl transition-shadow">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center shadow-md">
                <TrendingDown className="w-7 h-7 text-red-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-600 font-medium mb-1">Total Gastos del Mes</p>
                {cargandoResumenMes ? (
                  <p className="text-2xl font-bold text-gray-900">Cargando...</p>
                ) : (
                  <p className="text-3xl font-bold text-gray-900">{formatearMoneda(totalGastosMesActual)}</p>
                )}
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-white shadow-lg rounded-xl border border-gray-200 hover:shadow-xl transition-shadow">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center shadow-md">
                <TrendingUp className="w-7 h-7 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-600 font-medium mb-1">Ganancia Neta</p>
                {cargandoResumenMes ? (
                  <p className="text-2xl font-bold text-gray-900">Cargando...</p>
                ) : (
                  <p className={`text-3xl font-bold ${totalIngresosMesActual - totalGastosMesActual >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatearMoneda(totalIngresosMesActual - totalGastosMesActual)}
                  </p>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Botón para ver resúmenes históricos */}
        <div className="mb-8 flex justify-center">
          <Button
            onClick={abrirResumenesHistoricos}
            variant="outline"
            className="gap-2 bg-white hover:bg-gray-100 border-gray-300 text-gray-700 shadow-md hover:shadow-lg transition-all"
          >
            <History className="w-4 h-4" />
            Ver Resúmenes de Últimos 6 Meses
          </Button>
        </div>

        {/* Historial Mensual de Ingresos */}
        <Card className="p-6 mb-8 bg-white shadow-lg rounded-xl border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Historial Mensual de Ingresos</h2>

          {cargandoHistorialIngresos ? (
            <p className="text-foreground/70 text-center py-8">Cargando historial...</p>
          ) : historialIngresosPorMes.length === 0 ? (
            <p className="text-foreground/70 text-center py-8">No hay registros de ingresos aún</p>
          ) : (
            <div className="space-y-2">
              {(() => {
                const mesActual = new Date()
                const mesActualFormato = `${mesActual.getFullYear()}-${String(mesActual.getMonth() + 1).padStart(2, '0')}`
                const ingresosDelMesActual = historialIngresosPorMes.filter((item) => {
                  const mesKey = `${item.mes.getFullYear()}-${String(item.mes.getMonth() + 1).padStart(2, '0')}`
                  return mesKey === mesActualFormato
                })
                return ingresosDelMesActual.map((item, index) => {
                  const mesKey = `${item.mes.getFullYear()}-${String(item.mes.getMonth() + 1).padStart(2, '0')}`
                  const expandido = mesIngresosExpandido === mesKey
                  const mesNombre = item.mes.toLocaleString("es-AR", { month: "long", year: "numeric" })
                  const detalleIngresos = detalleIngresosPorMes[mesKey] || []
                  const cargandoDetalle = cargandoDetalleIngresos[mesKey] || false

                  return (
                    <div key={index} className="border border-border rounded-lg overflow-hidden">
                      <div
                        className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50"
                        onClick={async () => {
                          if (!expandido) {
                            setMesIngresosExpandido(mesKey)
                            await cargarDetalleIngresosMes(item.mes)
                          } else {
                            setMesIngresosExpandido(null)
                          }
                        }}
                      >
                        <div className="flex items-center gap-4">
                          <div>
                            <p className="font-semibold text-foreground capitalize">
                              {mesNombre.charAt(0).toUpperCase() + mesNombre.slice(1)}
                            </p>
                            <p className="text-sm text-foreground/70 mt-1">
                              Ingresos registrados: {detalleIngresos.length > 0 ? detalleIngresos.length : item.cantidad_ingresos || 0}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <p className="text-xl font-bold text-green-600">{formatearMoneda(item.total_ingresos)}</p>
                          {expandido ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </div>
                      </div>

                      {expandido && (
                        <div className="border-t border-border p-4 bg-muted/20">
                          {cargandoDetalle ? (
                            <p className="text-foreground/70 text-center py-4">Cargando detalles...</p>
                          ) : detalleIngresos.length === 0 ? (
                            <p className="text-foreground/70 text-center py-4">No hay ingresos registrados en este mes</p>
                          ) : (
                            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                              {(() => {
                                const mesActual = new Date()
                                const mesActualFormato = `${mesActual.getFullYear()}-${String(mesActual.getMonth() + 1).padStart(2, '0')}`
                                const ingresosDelMesActual = detalleIngresos.filter((pago: any) => {
                                  const mesPago = (pago as any).mes_pago
                                  if (mesPago) {
                                    return mesPago === mesActualFormato
                                  }
                                  // Si no tiene mes_pago, usar fecha_pago como fallback
                                  const fechaPago = new Date(pago.fecha_pago)
                                  const mesPagoFecha = `${fechaPago.getFullYear()}-${String(fechaPago.getMonth() + 1).padStart(2, '0')}`
                                  return mesPagoFecha === mesActualFormato
                                })
                                return ingresosDelMesActual.map((pago) => (
                                  <div
                                    key={pago.id}
                                    className="flex items-start justify-between bg-background/50 p-3 rounded-lg border border-border"
                                  >
                                    <div className="flex-1">
                                      <p className="font-medium text-foreground">
                                        {pago.cliente_nombre} {pago.cliente_apellido}
                                      </p>
                                      <p className="text-sm text-foreground/70 mt-1">
                                        {formatearFecha(pago.fecha_pago)} • {pago.plan_membresia}
                                        {pago.notas && ` • ${pago.notas}`}
                                      </p>
                                    </div>
                                    <div className="ml-4 flex items-center gap-3">
                                      <p className="font-semibold text-green-600 text-lg">
                                        {formatearMoneda(Number(pago.monto))}
                                      </p>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={(e) => {
                                          e.stopPropagation()
                                          setPagoAEliminar(pago.id)
                                        }}
                                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  </div>
                                ))
                              })()}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })
              })()}
            </div>
          )}
        </Card>

        {/* Historial Mensual de Gastos */}
        <Card className="p-6 mb-8 bg-white shadow-lg rounded-xl border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Historial Mensual de Gastos</h2>

          {cargandoHistorialGastos ? (
            <p className="text-foreground/70 text-center py-8">Cargando historial...</p>
          ) : historialGastosPorMes.length === 0 ? (
            <p className="text-foreground/70 text-center py-8">No hay registros de gastos aún</p>
          ) : (
            <div className="space-y-2">
              {historialGastosPorMes.map((item, index) => {
                const mesKey = `${item.mes.getFullYear()}-${String(item.mes.getMonth() + 1).padStart(2, '0')}`
                const expandido = mesGastosExpandido === mesKey
                const mesNombre = item.mes.toLocaleString("es-AR", { month: "long", year: "numeric" })
                const detalleGastos = detalleGastosPorMes[mesKey] || []
                const cargandoDetalle = cargandoDetalleGastos[mesKey] || false

                return (
                  <div key={index} className="border border-border rounded-lg overflow-hidden">
                    <div
                      className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50"
                      onClick={async () => {
                        if (!expandido) {
                          setMesGastosExpandido(mesKey)
                          await cargarDetalleGastosMes(item.mes)
                        } else {
                          setMesGastosExpandido(null)
                        }
                      }}
                    >
                      <div className="flex items-center gap-4">
                        <div>
                          <p className="font-semibold text-foreground capitalize">
                            {mesNombre.charAt(0).toUpperCase() + mesNombre.slice(1)}
                          </p>
                          <p className="text-sm text-foreground/70 mt-1">
                            Gastos registrados: {detalleGastos.length > 0 ? detalleGastos.length : item.cantidad_gastos || 0}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className="text-xl font-bold text-red-600">{formatearMoneda(item.total_gastos)}</p>
                        {expandido ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </div>
                    </div>

                    {expandido && (
                      <div className="border-t border-border p-4 bg-muted/20">
                        {cargandoDetalle ? (
                          <p className="text-foreground/70 text-center py-4">Cargando detalles...</p>
                        ) : detalleGastos.length === 0 ? (
                          <p className="text-foreground/70 text-center py-4">No hay gastos registrados en este mes</p>
                        ) : (
                          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                            {detalleGastos.map((gasto) => (
                              <div
                                key={gasto.id}
                                className="flex items-start justify-between bg-background/50 p-3 rounded-lg border border-border"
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
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      setGastoAEliminar(gasto.id)
                                    }}
                                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </Card>

        {/* Sección de Gastos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <FormularioGastos
            onGastoCreado={async () => {
              await cargarGastos()
              await cargarResumenMesActual()
              await cargarHistorialGastos()
              // Limpiar detalle del mes actual 
              const mesActual = new Date()
              const mesKey = `${mesActual.getFullYear()}-${String(mesActual.getMonth() + 1).padStart(2, '0')}`
              setDetalleGastosPorMes(prev => {
                const nuevo = { ...prev }
                delete nuevo[mesKey]
                return nuevo
              })

              // Limpiar detalle del mes 
              setDetalleGastosHistorico(prev => {
                const nuevo = { ...prev }
                delete nuevo[mesKey]
                return nuevo
              })

              // Recargar resúmenes históricos
              if (mostrarResumenesHistoricos) {
                try {
                  const resumenes = await getResumenesUltimos6Meses()
                  setResumenesHistoricos(resumenes)
                } catch (error) {
                  console.error('Error al recargar resúmenes históricos:', error)
                }
              }
            }}
          />
          <ListaGastos gastos={gastos} cargando={cargandoGastos} onEliminar={setGastoAEliminar} />
        </div>
      </div>

      {pagoAEliminar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="p-6 max-w-md mx-4">
            <h3 className="text-xl font-bold text-foreground mb-4">Confirmar Eliminación</h3>
            <p className="text-foreground/80 mb-6">
              ¿Estás seguro de que deseas eliminar este pago? Esta acción no se puede deshacer.
            </p>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setPagoAEliminar(null)}>
                Cancelar
              </Button>
              <Button
                variant="destructive"
                onClick={() => eliminarPago(pagoAEliminar)}
                className="bg-red-600 hover:bg-red-700"
              >
                Eliminar
              </Button>
            </div>
          </Card>
        </div>
      )}

      {gastoAEliminar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="p-6 max-w-md mx-4">
            <h3 className="text-xl font-bold text-foreground mb-4">Confirmar Eliminación</h3>
            <p className="text-foreground/80 mb-6">
              ¿Estás seguro de que deseas eliminar este gasto? Esta acción no se puede deshacer.
            </p>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setGastoAEliminar(null)}>
                Cancelar
              </Button>
              <Button
                variant="destructive"
                onClick={() => eliminarGasto(gastoAEliminar)}
                className="bg-red-600 hover:bg-red-700"
              >
                Eliminar
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Modal de Resúmenes Históricos */}
      {mostrarResumenesHistoricos && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="p-6 max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground">Resúmenes de Últimos 6 Meses</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMostrarResumenesHistoricos(false)}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto pr-2">
              {cargandoResumenesHistoricos ? (
                <p className="text-foreground/70 text-center py-8">Cargando resúmenes...</p>
              ) : resumenesHistoricos.length === 0 ? (
                <p className="text-foreground/70 text-center py-8">No hay resúmenes disponibles</p>
              ) : (
                <div className="space-y-4">
                  {resumenesHistoricos.map((resumen, index) => {
                    const mesKey = `${resumen.mes.getFullYear()}-${String(resumen.mes.getMonth() + 1).padStart(2, '0')}`
                    const mesNombre = resumen.mes.toLocaleString("es-AR", { month: "long", year: "numeric" })
                    const esMesActual = resumen.mes.getMonth() === new Date().getMonth() &&
                      resumen.mes.getFullYear() === new Date().getFullYear()
                    const expandido = mesHistoricoExpandido === mesKey
                    const detalleIngresos = detalleIngresosHistorico[mesKey] || []
                    const detalleGastos = detalleGastosHistorico[mesKey] || []
                    const cargandoIngresos = cargandoDetalleIngresosHistorico[mesKey] || false
                    const cargandoGastos = cargandoDetalleGastosHistorico[mesKey] || false

                    return (
                      <div
                        key={index}
                        className={`border border-border rounded-lg overflow-hidden ${esMesActual ? 'bg-primary/5 border-primary/20' : 'bg-muted/30'}`}
                      >
                        <div className="p-4">
                          <div
                            className="flex items-center justify-between mb-3 cursor-pointer hover:bg-muted/50 -m-4 p-4 rounded-t-lg"
                            onClick={async () => {
                              if (!expandido) {
                                setMesHistoricoExpandido(mesKey)
                                await cargarDetalleHistorico(resumen.mes)
                              } else {
                                setMesHistoricoExpandido(null)
                              }
                            }}
                          >
                            <h3 className="text-lg font-semibold text-foreground capitalize">
                              {mesNombre.charAt(0).toUpperCase() + mesNombre.slice(1)}
                              {esMesActual && <span className="ml-2 text-sm text-primary">(Mes Actual)</span>}
                            </h3>
                            {expandido ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                          </div>

                          <div className="mb-3 space-y-2">
                            <p className="text-sm text-foreground/70">
                              Ingresos registrados: <span className="font-semibold text-foreground">{detalleIngresos.length > 0 ? detalleIngresos.length : resumen.cantidad_ingresos || 0}</span>
                            </p>
                            <p className="text-sm text-foreground/70">
                              Gastos registrados: <span className="font-semibold text-foreground">{detalleGastos.length > 0 ? detalleGastos.length : resumen.cantidad_gastos || 0}</span>
                            </p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-background/50 p-3 rounded-lg border border-border">
                              <p className="text-sm text-foreground/70 mb-1">Total Ingresos</p>
                              <p className="text-xl font-bold text-green-600">
                                {formatearMoneda(resumen.total_ingresos)}
                              </p>
                            </div>

                            <div className="bg-background/50 p-3 rounded-lg border border-border">
                              <p className="text-sm text-foreground/70 mb-1">Total Gastos</p>
                              <p className="text-xl font-bold text-red-600">
                                {formatearMoneda(resumen.total_gastos)}
                              </p>
                            </div>

                            <div className="bg-background/50 p-3 rounded-lg border border-border">
                              <p className="text-sm text-foreground/70 mb-1">Ganancia Neta</p>
                              <p className={`text-xl font-bold ${resumen.ganancia_neta >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {formatearMoneda(resumen.ganancia_neta)}
                              </p>
                            </div>
                          </div>
                        </div>

                        {expandido && (
                          <div className="border-t border-border bg-muted/20">
                            {/* Detalles de Ingresos */}
                            <div className="p-4 border-b border-border">
                              <h4 className="text-md font-semibold text-foreground mb-3 flex items-center gap-2">
                                <DollarSign className="w-4 h-4 text-green-600" />
                                Detalle de Ingresos
                              </h4>
                              {cargandoIngresos ? (
                                <p className="text-foreground/70 text-center py-4">Cargando ingresos...</p>
                              ) : detalleIngresos.length === 0 ? (
                                <p className="text-foreground/70 text-center py-4">No hay ingresos registrados en este mes</p>
                              ) : (
                                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                                  {detalleIngresos.map((pago) => (
                                    <div
                                      key={pago.id}
                                      className="flex items-start justify-between bg-background/50 p-3 rounded-lg border border-border"
                                    >
                                      <div className="flex-1">
                                        <p className="font-medium text-foreground">
                                          {pago.cliente_nombre} {pago.cliente_apellido}
                                        </p>
                                        <p className="text-sm text-foreground/70 mt-1">
                                          {formatearFecha(pago.fecha_pago)} • {pago.plan_membresia}
                                          {pago.notas && ` • ${pago.notas}`}
                                        </p>
                                      </div>
                                      <div className="ml-4">
                                        <p className="font-semibold text-green-600 text-lg">
                                          {formatearMoneda(Number(pago.monto))}
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Detalles de Gastos */}
                            <div className="p-4">
                              <h4 className="text-md font-semibold text-foreground mb-3 flex items-center gap-2">
                                <TrendingDown className="w-4 h-4 text-red-600" />
                                Detalle de Gastos
                              </h4>
                              {cargandoGastos ? (
                                <p className="text-foreground/70 text-center py-4">Cargando gastos...</p>
                              ) : detalleGastos.length === 0 ? (
                                <p className="text-foreground/70 text-center py-4">No hay gastos registrados en este mes</p>
                              ) : (
                                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                                  {detalleGastos.map((gasto) => (
                                    <div
                                      key={gasto.id}
                                      className="flex items-start justify-between bg-background/50 p-3 rounded-lg border border-border"
                                    >
                                      <div className="flex-1">
                                        <p className="font-medium text-foreground">{gasto.descripcion}</p>
                                        <p className="text-sm text-foreground/70 mt-1">
                                          {formatearFecha(gasto.fecha)}
                                          {gasto.creado_por && ` • ${gasto.creado_por}`}
                                        </p>
                                      </div>
                                      <div className="ml-4">
                                        <p className="font-semibold text-red-600 text-lg">
                                          {formatearMoneda(Number(gasto.monto))}
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <Button variant="outline" onClick={() => setMostrarResumenesHistoricos(false)}>
                Cerrar
              </Button>
            </div>
          </Card>
        </div>
      )}
    </main>
  )
}

