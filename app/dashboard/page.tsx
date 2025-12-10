"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "../componentes/DashboardLayout";

interface Categoria {
  _id: string;
  nombre: string;
}

interface Destino {
  _id: string;
  nombre: string;
  pais: string;
  descripcion: string;
  categoria: {
    _id: string;
    nombre: string;
  };
  ratingPromedio: number;
}

export default function Dashboard() {
  const router = useRouter();
  const [destinos, setDestinos] = useState<Destino[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<string>("todas");
  const [busqueda, setBusqueda] = useState("");
  const [loading, setLoading] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [nuevoDestino, setNuevoDestino] = useState({
    nombre: "",
    pais: "",
    descripcion: "",
    categoria: "",
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  async function cargarDatos() {
    try {
      const [resDestinos, resCategorias] = await Promise.all([
        fetch("/api/destinos"),
        fetch("/api/categorias"),
      ]);
      
      if (resDestinos.ok) {
        const dataDestinos = await resDestinos.json();
        setDestinos(dataDestinos);
      }
      
      if (resCategorias.ok) {
        const dataCategorias = await resCategorias.json();
        setCategorias(dataCategorias);
      }
    } catch (error) {
      console.error("Error cargando datos:", error);
    } finally {
      setLoading(false);
    }
  }

  async function agregarDestino(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/destinos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevoDestino),
      });
      if (res.ok) {
        setMostrarFormulario(false);
        setNuevoDestino({ nombre: "", pais: "", descripcion: "", categoria: "" });
        cargarDatos();
      }
    } catch (error) {
      console.error("Error agregando destino:", error);
    }
  }

  const destinosFiltrados = destinos.filter((d) => {
    const coincideBusqueda =
      d.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      d.pais.toLowerCase().includes(busqueda.toLowerCase());
    
    const coincideCategoria =
      categoriaSeleccionada === "todas" ||
      d.categoria?._id === categoriaSeleccionada;

    return coincideBusqueda && coincideCategoria;
  });

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Gestión de Destinos</h1>
          <button
            onClick={() => setMostrarFormulario(!mostrarFormulario)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            {mostrarFormulario ? "Cancelar" : "+ Agregar Destino"}
          </button>
        </div>

        {mostrarFormulario && (
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Nuevo Destino</h2>
            <form onSubmit={agregarDestino} className="space-y-4">
              <input
                type="text"
                placeholder="Nombre del destino"
                value={nuevoDestino.nombre}
                onChange={(e) => setNuevoDestino({ ...nuevoDestino, nombre: e.target.value })}
                className="border px-3 py-2 w-full rounded text-gray-800"
                required
              />
              <input
                type="text"
                placeholder="País"
                value={nuevoDestino.pais}
                onChange={(e) => setNuevoDestino({ ...nuevoDestino, pais: e.target.value })}
                className="border px-3 py-2 w-full rounded text-gray-800"
                required
              />
              <textarea
                placeholder="Descripción"
                value={nuevoDestino.descripcion}
                onChange={(e) => setNuevoDestino({ ...nuevoDestino, descripcion: e.target.value })}
                className="border px-3 py-2 w-full rounded text-gray-800"
                rows={3}
                required
              />
              <select
                value={nuevoDestino.categoria}
                onChange={(e) => setNuevoDestino({ ...nuevoDestino, categoria: e.target.value })}
                className="border px-3 py-2 w-full rounded text-gray-800"
                required
              >
                <option value="">Selecciona una categoría</option>
                {categorias.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.nombre}
                  </option>
                ))}
              </select>
              <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                Guardar Destino
              </button>
            </form>
          </div>
        )}

        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <div className="flex flex-wrap gap-2 mb-4">
            <button
              onClick={() => setCategoriaSeleccionada("todas")}
              className={`px-4 py-2 rounded ${
                categoriaSeleccionada === "todas"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-800 hover:bg-gray-300"
              }`}
            >
              Todas
            </button>
            {categorias.map((cat) => (
              <button
                key={cat._id}
                onClick={() => setCategoriaSeleccionada(cat._id)}
                className={`px-4 py-2 rounded ${
                  categoriaSeleccionada === cat._id
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                }`}
              >
                {cat.nombre}
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder="Buscar destinos por nombre"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="border px-4 py-2 w-full rounded text-gray-800"
          />
        </div>

        {loading ? (
          <p className="text-center text-gray-600">Cargando destinos...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {destinosFiltrados.map((destino) => (
              <div
                key={destino._id}
                className="bg-white p-6 rounded-lg shadow hover:shadow-xl transition cursor-pointer"
                onClick={() => router.push(`/destinos/${destino._id}`)}
              >
                <h2 className="text-xl font-bold text-gray-800 mb-2">{destino.nombre}</h2>
                <p className="text-gray-600 mb-2"> {destino.pais}</p>
                <p className="text-gray-700 text-sm mb-3 line-clamp-2">{destino.descripcion}</p>
                <div className="flex justify-between items-center">
                  <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">
                    {destino.categoria?.nombre || "Sin categoría"}
                  </span>
                  <span className="text-yellow-500 font-bold">
                    ⭐ {destino.ratingPromedio.toFixed(1)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && destinosFiltrados.length === 0 && (
          <div className="text-center text-gray-600 mt-8 bg-white p-8 rounded-lg">
            <p className="text-xl">No se encontraron destinos</p>
            <p className="text-sm mt-2">Intenta con otros filtros o agrega un nuevo destino</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}