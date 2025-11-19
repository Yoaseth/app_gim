import Link from "next/link"
import { Users, UserPlus, DollarSign } from "lucide-react"
import { Card } from "@/components/ui/card"

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-12 px-4">
        <header className="mb-12 text-center">

          {/* Logo de la empresa */}
          <div className="flex justify-center mb-8">
            <img src="/logo.png" alt="Squashnye Fitness Club" className="h-32 w-auto mb-6 rounded-full shadow-lg" />
          </div>

          <h1 className="text-5xl font-bold text-gray-900 mb-3">Welcome to SqueashNyE</h1>
          <p className="text-gray-600 text-xl">Sistema de Gestión de Membresías</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Botón de Listado */}
          <Link href="/listado">
            <Card className="p-8 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer border border-gray-200 bg-white rounded-xl shadow-md">
              <div className="flex flex-col items-center text-center gap-4">
                <div className="w-20 h-20 rounded-full bg-orange-100 flex items-center justify-center shadow-md">
                  <Users className="w-10 h-10 text-orange-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Listado de Clientes</h2>
                <p className="text-gray-600">Ver todos los clientes y su estado de membresía</p>
              </div>
            </Card>
          </Link>

          {/* Botón de Agregar Cliente */}
          <Link href="/agregar-cliente">
            <Card className="p-8 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer border border-gray-200 bg-white rounded-xl shadow-md">
              <div className="flex flex-col items-center text-center gap-4">
                <div className="w-20 h-20 rounded-full bg-orange-100 flex items-center justify-center shadow-md">
                  <UserPlus className="w-10 h-10 text-orange-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Agregar Cliente</h2>
                <p className="text-gray-600">Registrar nuevos miembros del gimnasio</p>
              </div>
            </Card>
          </Link>

          {/* Botón de Resumen de Ingresos */}
          <Link href="/ingresos">
            <Card className="p-8 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer border border-gray-200 bg-white rounded-xl shadow-md">
              <div className="flex flex-col items-center text-center gap-4">
                <div className="w-20 h-20 rounded-full bg-orange-100 flex items-center justify-center shadow-md">
                  <DollarSign className="w-10 h-10 text-orange-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Resumen de Ingresos</h2>
                <p className="text-gray-600">Ver ingresos diarios y mensuales históricos</p>
              </div>
            </Card>
          </Link>
        </div>
      </div>
    </main>
  )
}
