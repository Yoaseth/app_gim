import { GestionClientes } from "@/components/gestion-clientes"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ListadoPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8 px-4">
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

          <h1 className="text-4xl font-bold text-gray-900 mb-2">SquashNyE</h1>
          <p className="text-gray-600 text-lg">Listado de Clientes</p>
        </header>

        <GestionClientes />
      </div>
    </main>
  )
}
