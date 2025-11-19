"use client"

import { useState } from "react"
import Link from "next/link"
import { createBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Lock, User, ArrowLeft } from "lucide-react"

export function LoginIngresos() {
  const [usuario, setUsuario] = useState("")
  const [contraseña, setContraseña] = useState("")
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState("")
  const { toast } = useToast()
  const supabase = createBrowserClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setCargando(true)

    if (!usuario.trim() || !contraseña.trim()) {
      setError("Por favor, completa todos los campos")
      setCargando(false)
      return
    }

    try {
      const { data, error: queryError } = await supabase
        .from("accesos_ingresos")
        .select('usuario, "contraseña"')
        .eq("usuario", usuario.trim())
        .single()

      if (queryError) {
        if (queryError.code === "PGRST116") {
          setError("Usuario o contraseña incorrectos")
        } else {
          throw queryError
        }
        setCargando(false)
        return
      }

      if (!data) {
        setError("Usuario o contraseña incorrectos")
        setCargando(false)
        return
      }

      // Comparar contraseña con la contraseña almacenada en la base de datos
      if ((data as any)["contraseña"] !== contraseña) {
        setError("Usuario o contraseña incorrectos")
        setCargando(false)
        return
      }

      // Guardar autorización en localStorage
      localStorage.setItem("autorizado_ingresos", "true")
      
      toast({
        title: "Inicio de sesión exitoso",
        description: "Bienvenido al sistema de ingresos",
      })

      // Recargar la página para actualizar el estado del usuario
      window.location.reload()
    } catch (error) {
      console.error("[v0] Error al validar credenciales:", error)
      setError("Error al validar las credenciales. Por favor intenta de nuevo.")
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-6">
          <Link href="/">
            <Button variant="outline" className="gap-2 bg-white/10 hover:bg-white/20 border-white/20 text-white backdrop-blur-sm">
              <ArrowLeft className="w-4 h-4" />
              Volver al Menú
            </Button>
          </Link>
        </div>
        <Card className="w-full bg-white/95 backdrop-blur-sm shadow-2xl border-gray-200 rounded-xl">
          <CardHeader className="text-center pb-6">
            <div className="flex justify-center mb-4">
              <img src="/logo.png" alt="Squashnye Fitness Club" className="h-20 w-auto rounded-full shadow-lg" />
            </div>
            <CardTitle className="text-3xl font-bold text-gray-900">Acceso a Ingresos</CardTitle>
            <p className="text-gray-600 mt-2">Ingresa tus credenciales para continuar</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <Alert variant="destructive" className="bg-red-50 border-red-200 text-red-800">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="usuario" className="text-gray-700 font-semibold">Usuario</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="usuario"
                  type="text"
                  placeholder="Ingresa tu usuario"
                  value={usuario}
                  onChange={(e) => setUsuario(e.target.value)}
                  className="pl-10 bg-white border-gray-300 text-gray-900 focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  disabled={cargando}
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contraseña" className="text-gray-700 font-semibold">Contraseña</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="contraseña"
                  type="password"
                  placeholder="Ingresa tu contraseña"
                  value={contraseña}
                  onChange={(e) => setContraseña(e.target.value)}
                  className="pl-10 bg-white border-gray-300 text-gray-900 focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  disabled={cargando}
                  autoComplete="current-password"
                />
              </div>
            </div>

              <Button
                type="submit"
                className="w-full bg-orange-500 hover:bg-orange-600 text-white shadow-md hover:shadow-lg transition-all mt-6"
                disabled={cargando}
              >
                {cargando ? "Validando..." : "Iniciar Sesión"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

