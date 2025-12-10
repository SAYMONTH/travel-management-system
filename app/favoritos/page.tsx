"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "../componentes/DashboardLayout";

interface Destino {
  _id: string;
  nombre: string;
  pais: string;
  descripcion: string;
  categoria: {
    nombre: string;
  };
  ratingPromedio: number;
}

interface Favorito {
  _id: string;
  destino: Destino;
  fechaAgregado: string;
}

export default function Favoritos() {
  const router = useRouter();
  const [favoritos, setFavoritos] = useState<Favorito[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarFavoritos();
  }, []);

  async function cargarFavoritos() {
    try {
      const res = await fetch("/api/favoritos");
      if (res.ok) {
        const data = await res.json();
        setFavoritos(data);
      }
    } catch (error) {
      console.error("Error cargando favoritos:", error);
    } finally {
      setLoading(false);
    }
  }

  async function eliminarFavorito(id: string) {
    if (!confirm("¿Eliminar de favoritos?")) return;
    try {
      const res = await fetch(`/api/favoritos/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        cargarFavoritos();
      }
    } catch (error) {
      console.error("Error eliminando favorito:", error);
    }
  }

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6"> Mis Favoritos</h1>

        {loading ? (
          <p className="text-center text-gray-600">Cargando favoritos...</p>
        ) : favoritos.length === 0 ? (
          <div className="text-center text-gray-600 mt-8 bg-white p-8 rounded-lg">
            <p className="text-xl">No tienes destinos favoritos</p>
            <p className="text-sm mt-2">Explora destinos y agrégalos a tus favoritos</p>
            <button
              onClick={() => router.push("/dashboard")}
              className="mt-4 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
            >
              Ver Destinos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favoritos.map((fav) => (
              <div
                key={fav._id}
                className="bg-white p-6 rounded-lg shadow hover:shadow-xl transition"
              >
                <div className="flex justify-between items-start mb-3">
                  <h2
                    className="text-xl font-bold text-gray-800 cursor-pointer hover:text-blue-600"
                    onClick={() => router.push(`/destinos/${fav.destino._id}`)}
                  >
                    {fav.destino.nombre}
                  </h2>
                  <button
                    onClick={() => eliminarFavorito(fav._id)}
                    className="text-red-500 hover:text-red-700"
                    title="Eliminar de favoritos"
                  >
                    ❌
                  </button>
                </div>
                <p className="text-gray-600 mb-2"> {fav.destino.pais}</p>
                <p className="text-gray-700 text-sm mb-3 line-clamp-2">
                  {fav.destino.descripcion}
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">
                    {fav.destino.categoria?.nombre || "Sin categoría"}
                  </span>
                  <span className="text-yellow-500 font-bold">
                    ⭐ {fav.destino.ratingPromedio.toFixed(1)}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-3">
                  Agregado: {new Date(fav.fechaAgregado).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
