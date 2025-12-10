"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "../../componentes/DashboardLayout";

interface Estadistica {
  _id: string;
  nombre: string;
  valor: number;
  detalles: any;
  fechaActualizacion: string;
}

export default function AdminReportes() {
  const router = useRouter();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [estadisticas, setEstadisticas] = useState<Estadistica[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const usuario = localStorage.getItem("usuario");
    if (!usuario) {
      router.push("/auth/login");
      return;
    }
    const userData = JSON.parse(usuario);
    if (userData.rol !== "admin") {
      router.push("/dashboard");
      return;
    }
    setUserRole(userData.rol);
    cargarEstadisticas();
  }, [router]);

  async function cargarEstadisticas() {
    try {
      const res = await fetch("/api/estadisticas");
      if (res.ok) {
        const data = await res.json();
        setEstadisticas(data);
      }
    } catch (error) {
      console.error("Error cargando estadísticas:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Reportes y Estadísticas</h1>

        {loading ? (
          <p className="text-center text-gray-600">Cargando reportes...</p>
        ) : (
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Estadísticas del Sistema</h2>
            {estadisticas.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">
                        Métrica
                      </th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">
                        Valor
                      </th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">
                        Última Actualización
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {estadisticas.map((stat) => (
                      <tr key={stat._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-800">{stat.nombre}</td>
                        <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                          {stat.valor}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {new Date(stat.fechaActualizacion).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center text-gray-600">No hay estadísticas disponibles</p>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
