"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "../componentes/DashboardLayout";

interface Destino {
  _id: string;
  nombre: string;
}

interface Itinerario {
  _id: string;
  nombre: string;
  destinos: Destino[];
  notas: string;
  fechaInicio?: string;
  fechaFin?: string;
  createdAt: string;
}

export default function Itinerarios() {
  const router = useRouter();
  const [itinerarios, setItinerarios] = useState<Itinerario[]>([]);
  const [destinos, setDestinos] = useState<Destino[]>([]);
  const [loading, setLoading] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [nuevoItinerario, setNuevoItinerario] = useState({
    nombre: "",
    destinosSeleccionados: [] as string[],
    notas: "",
    fechaInicio: "",
    fechaFin: "",
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  async function cargarDatos() {
    try {
      const [resItinerarios, resDestinos] = await Promise.all([
        fetch("/api/itinerarios"),
        fetch("/api/destinos"),
      ]);
      
      if (resItinerarios.ok) {
        const data = await resItinerarios.json();
        setItinerarios(data);
      }
      
      if (resDestinos.ok) {
        const data = await resDestinos.json();
        setDestinos(data);
      }
    } catch (error) {
      console.error("Error cargando datos:", error);
    } finally {
      setLoading(false);
    }
  }

  async function crearItinerario(e: React.FormEvent) {
    e.preventDefault();
    try {
      // Obtener usuario del localStorage
      const usuarioStr = localStorage.getItem("usuario");
      if (!usuarioStr) {
        alert("Debes iniciar sesión para crear itinerarios");
        router.push("/auth/login");
        return;
      }
      const usuario = JSON.parse(usuarioStr);

      const res = await fetch("/api/itinerarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usuario: usuario._id,
          nombre: nuevoItinerario.nombre,
          destinos: nuevoItinerario.destinosSeleccionados,
          notas: nuevoItinerario.notas,
          fechaInicio: nuevoItinerario.fechaInicio || null,
          fechaFin: nuevoItinerario.fechaFin || null,
        }),
      });
      if (res.ok) {
        setMostrarFormulario(false);
        setNuevoItinerario({
          nombre: "",
          destinosSeleccionados: [],
          notas: "",
          fechaInicio: "",
          fechaFin: "",
        });
        cargarDatos();
      } else {
        const error = await res.json();
        alert(`Error: ${error.error || "No se pudo crear el itinerario"}`);
      }
    } catch (error) {
      console.error("Error creando itinerario:", error);
      alert("Error al crear itinerario");
    }
  }

  async function eliminarItinerario(id: string) {
    if (!confirm("¿Eliminar este itinerario?")) return;
    try {
      const res = await fetch(`/api/itinerarios/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        cargarDatos();
      }
    } catch (error) {
      console.error("Error eliminando itinerario:", error);
    }
  }

  function toggleDestino(destinoId: string) {
    setNuevoItinerario((prev) => ({
      ...prev,
      destinosSeleccionados: prev.destinosSeleccionados.includes(destinoId)
        ? prev.destinosSeleccionados.filter((id) => id !== destinoId)
        : [...prev.destinosSeleccionados, destinoId],
    }));
  }

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800"> Mis Itinerarios</h1>
          <button
            onClick={() => setMostrarFormulario(!mostrarFormulario)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            {mostrarFormulario ? "Cancelar" : "+ Crear Itinerario"}
          </button>
        </div>

        {mostrarFormulario && (
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Nuevo Itinerario</h2>
            <form onSubmit={crearItinerario} className="space-y-4">
              <input
                type="text"
                placeholder="Nombre del itinerario"
                value={nuevoItinerario.nombre}
                onChange={(e) => setNuevoItinerario({ ...nuevoItinerario, nombre: e.target.value })}
                className="border px-3 py-2 w-full rounded text-gray-800"
                required
              />
              
              <div>
                <label className="block text-gray-700 mb-2 font-semibold">
                  Selecciona destinos:
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto border p-2 rounded">
                  {destinos.map((destino) => (
                    <label
                      key={destino._id}
                      className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 p-2 rounded"
                    >
                      <input
                        type="checkbox"
                        checked={nuevoItinerario.destinosSeleccionados.includes(destino._id)}
                        onChange={() => toggleDestino(destino._id)}
                        className="cursor-pointer"
                      />
                      <span className="text-sm text-gray-800">{destino.nombre}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1">Fecha inicio (opcional)</label>
                  <input
                    type="date"
                    value={nuevoItinerario.fechaInicio}
                    onChange={(e) => setNuevoItinerario({ ...nuevoItinerario, fechaInicio: e.target.value })}
                    className="border px-3 py-2 w-full rounded text-gray-800"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Fecha fin (opcional)</label>
                  <input
                    type="date"
                    value={nuevoItinerario.fechaFin}
                    onChange={(e) => setNuevoItinerario({ ...nuevoItinerario, fechaFin: e.target.value })}
                    className="border px-3 py-2 w-full rounded text-gray-800"
                  />
                </div>
              </div>

              <textarea
                placeholder="Notas adicionales"
                value={nuevoItinerario.notas}
                onChange={(e) => setNuevoItinerario({ ...nuevoItinerario, notas: e.target.value })}
                className="border px-3 py-2 w-full rounded text-gray-800"
                rows={3}
              />
              
              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                disabled={nuevoItinerario.destinosSeleccionados.length === 0}
              >
                Crear Itinerario
              </button>
            </form>
          </div>
        )}

        {loading ? (
          <p className="text-center text-gray-600">Cargando itinerarios...</p>
        ) : itinerarios.length === 0 ? (
          <div className="text-center text-gray-600 mt-8 bg-white p-8 rounded-lg">
            <p className="text-xl">No tienes itinerarios creados</p>
            <p className="text-sm mt-2">Crea tu primer itinerario para planificar tus viajes</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {itinerarios.map((itinerario) => (
              <div
                key={itinerario._id}
                className="bg-white p-6 rounded-lg shadow hover:shadow-xl transition"
              >
                <div className="flex justify-between items-start mb-3">
                  <h2 className="text-xl font-bold text-gray-800">{itinerario.nombre}</h2>
                  <button
                    onClick={() => eliminarItinerario(itinerario._id)}
                    className="text-red-500 hover:text-red-700"
                    title="Eliminar itinerario"
                  >
                    🗑️
                  </button>
                </div>

                <div className="mb-3">
                  <p className="text-sm text-gray-600 font-semibold mb-2">
                    Destinos ({itinerario.destinos.length}):
                  </p>
                  <ul className="space-y-1">
                    {itinerario.destinos.map((destino, idx) => (
                      <li key={idx} className="text-sm text-gray-700">
                        {idx + 1}. {destino.nombre}
                      </li>
                    ))}
                  </ul>
                </div>

                {itinerario.notas && (
                  <p className="text-sm text-gray-600 mb-3">
                    <strong>Notas:</strong> {itinerario.notas}
                  </p>
                )}

                {(itinerario.fechaInicio || itinerario.fechaFin) && (
                  <p className="text-xs text-gray-500">
                    {" "}
                    {itinerario.fechaInicio
                      ? new Date(itinerario.fechaInicio).toLocaleDateString()
                      : "?"}{" "}
                    -{" "}
                    {itinerario.fechaFin
                      ? new Date(itinerario.fechaFin).toLocaleDateString()
                      : "?"}
                  </p>
                )}

                <p className="text-xs text-gray-400 mt-2">
                  Creado: {new Date(itinerario.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
