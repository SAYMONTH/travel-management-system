"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "../../componentes/DashboardLayout";

interface Categoria {
  _id: string;
  nombre: string;
  descripcion: string;
  createdAt: string;
}

export default function AdminCategorias() {
  const router = useRouter();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editando, setEditando] = useState<string | null>(null);
  const [formulario, setFormulario] = useState({
    nombre: "",
    descripcion: "",
  });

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
    cargarCategorias();
  }, [router]);

  async function cargarCategorias() {
    try {
      const res = await fetch("/api/categorias");
      if (res.ok) {
        const data = await res.json();
        setCategorias(data);
      }
    } catch (error) {
      console.error("Error cargando categorías:", error);
    } finally {
      setLoading(false);
    }
  }

  async function guardarCategoria(e: React.FormEvent) {
    e.preventDefault();
    try {
      const url = editando ? `/api/categorias/${editando}` : "/api/categorias";
      const method = editando ? "PUT" : "POST";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formulario),
      });
      
      if (res.ok) {
        setMostrarFormulario(false);
        setEditando(null);
        setFormulario({ nombre: "", descripcion: "" });
        cargarCategorias();
      }
    } catch (error) {
      console.error("Error guardando categoría:", error);
    }
  }

  async function eliminarCategoria(id: string) {
    if (!confirm("¿Eliminar esta categoría?")) return;
    try {
      const res = await fetch(`/api/categorias/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        cargarCategorias();
      }
    } catch (error) {
      console.error("Error eliminando categoría:", error);
    }
  }

  function iniciarEdicion(categoria: Categoria) {
    setEditando(categoria._id);
    setFormulario({
      nombre: categoria.nombre,
      descripcion: categoria.descripcion,
    });
    setMostrarFormulario(true);
  }

  function cancelar() {
    setMostrarFormulario(false);
    setEditando(null);
    setFormulario({ nombre: "", descripcion: "" });
  }

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Gestión de Categorías</h1>
          <button
            onClick={() => setMostrarFormulario(!mostrarFormulario)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            {mostrarFormulario ? "Cancelar" : "+ Nueva Categoría"}
          </button>
        </div>

        {mostrarFormulario && (
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800">
              {editando ? "Editar Categoría" : "Nueva Categoría"}
            </h2>
            <form onSubmit={guardarCategoria} className="space-y-4">
              <input
                type="text"
                placeholder="Nombre de la categoría"
                value={formulario.nombre}
                onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })}
                className="border px-3 py-2 w-full rounded text-gray-800"
                required
              />
              <textarea
                placeholder="Descripción"
                value={formulario.descripcion}
                onChange={(e) => setFormulario({ ...formulario, descripcion: e.target.value })}
                className="border px-3 py-2 w-full rounded text-gray-800"
                rows={3}
                required
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  {editando ? "Actualizar" : "Crear"}
                </button>
                <button
                  type="button"
                  onClick={cancelar}
                  className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <p className="text-center text-gray-600">Cargando categorías...</p>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Nombre
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Descripción
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Creada
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {categorias.map((categoria) => (
                  <tr key={categoria._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {categoria.nombre}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {categoria.descripcion}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(categoria.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-right space-x-2">
                      <button
                        onClick={() => iniciarEdicion(categoria)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => eliminarCategoria(categoria._id)}
                        className="text-red-600 hover:text-red-800"
                      >
                         Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && categorias.length === 0 && (
          <div className="text-center text-gray-600 mt-8 bg-white p-8 rounded-lg">
            <p className="text-xl">No hay categorías creadas</p>
            <p className="text-sm mt-2">Crea la primera categoría para organizar los destinos</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
