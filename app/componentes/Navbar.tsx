"use client";

import { useRouter } from "next/navigation";

export default function Navbar() {
  const router = useRouter();

  function cerrarSesion() {
    // Aquí puedes agregar lógica para limpiar tokens/sesión
    router.push("/auth/login");
  }

  return (
    <nav className="bg-blue-600 text-white p-4 shadow-lg">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="text-2xl"></span>
          <h1 className="text-xl font-bold">Travel Management System</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm"></span>
          <button
            onClick={cerrarSesion}
            className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded text-sm"
          >
            Cerrar Sesión
          </button>
        </div>
      </div>
    </nav>
  );
}
