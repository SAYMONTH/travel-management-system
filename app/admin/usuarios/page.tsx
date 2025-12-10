"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "../../componentes/DashboardLayout";

interface Usuario {
  _id: string;
  nombre: string;
  correo: string;
  rol: string;
  favoritos: string[];
  fechaRegistro: string;
}

export default function AdminUsuarios() {
  const router = useRouter();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState<Usuario | null>(null);
  const [editando, setEditando] = useState(false);
  const [formulario, setFormulario] = useState({
    nombre: "",
    correo: "",
    rol: "",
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
    cargarUsuarios();
  }, [router]);

  async function cargarUsuarios() {
    try {
      const res = await fetch("/api/users");
      if (res.ok) {
        const data = await res.json();
        setUsuarios(data);
      }
    } catch (error) {
      console.error("Error cargando usuarios:", error);
    } finally {
      setLoading(false);
    }
  }

  function verPerfil(usuario: Usuario) {
    setUsuarioSeleccionado(usuario);
    setEditando(false);
  }

  function iniciarEdicion(usuario: Usuario) {
    setUsuarioSeleccionado(usuario);
    setFormulario({
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
    });
    setEditando(true);
  }

  async function guardarCambios(e: React.FormEvent) {
    e.preventDefault();
    if (!usuarioSeleccionado) return;

    try {
      const res = await fetch(`/api/users/${usuarioSeleccionado._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formulario),
      });
      if (res.ok) {
        setEditando(false);
        setUsuarioSeleccionado(null);
        cargarUsuarios();
      }
    } catch (error) {
      console.error("Error actualizando usuario:", error);
    }
  }

  async function cambiarRol(usuarioId: string, nuevoRol: string) {
    try {
      const res = await fetch(`/api/users/${usuarioId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rol: nuevoRol }),
      });
      if (res.ok) {
        cargarUsuarios();
      }
    } catch (error) {
      console.error("Error cambiando rol:", error);
    }
  }

  async function desactivarUsuario(usuarioId: string) {
    if (!confirm("¿Desactivar este usuario?")) return;
    try {
      const res = await fetch(`/api/users/${usuarioId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        cargarUsuarios();
      }
    } catch (error) {
      console.error("Error desactivando usuario:", error);
    }
  }

  function cerrarModal() {
    setUsuarioSeleccionado(null);
    setEditando(false);
  }

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Gestión de Usuarios</h1>

        {loading ? (
          <p className="text-center text-gray-600">Cargando usuarios...</p>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Nombre
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Correo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Rol
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Favoritos
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Registro
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {usuarios.map((usuario) => (
                  <tr key={usuario._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {usuario.nombre}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">{usuario.correo}</td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${
                          usuario.rol === "admin"
                            ? "bg-purple-100 text-purple-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {usuario.rol}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {usuario.favoritos?.length || 0}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(usuario.fechaRegistro).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-right space-x-2">
                      <button
                        onClick={() => verPerfil(usuario)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                         Ver
                      </button>
                      <button
                        onClick={() => iniciarEdicion(usuario)}
                        className="text-green-600 hover:text-green-800"
                      >
                         Editar
                      </button>
                      <button
                        onClick={() =>
                          cambiarRol(
                            usuario._id,
                            usuario.rol === "admin" ? "usuario" : "admin"
                          )
                        }
                        className="text-purple-600 hover:text-purple-800"
                      >
                         Rol
                      </button>
                      <button
                        onClick={() => desactivarUsuario(usuario._id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Borrar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && usuarios.length === 0 && (
          <div className="text-center text-gray-600 mt-8 bg-white p-8 rounded-lg">
            <p className="text-xl">No hay usuarios registrados</p>
          </div>
        )}

        {/* Modal de perfil/edición */}
        {usuarioSeleccionado && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-800">
                  {editando ? "Editar Usuario" : "Perfil de Usuario"}
                </h2>
                <button
                  onClick={cerrarModal}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>

              {!editando ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Nombre
                    </label>
                    <p className="text-gray-900">{usuarioSeleccionado.nombre}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Correo
                    </label>
                    <p className="text-gray-900">{usuarioSeleccionado.correo}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Rol
                    </label>
                    <span
                      className={`inline-block px-3 py-1 rounded text-sm font-semibold ${
                        usuarioSeleccionado.rol === "admin"
                          ? "bg-purple-100 text-purple-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {usuarioSeleccionado.rol}
                    </span>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Destinos Favoritos
                    </label>
                    <p className="text-gray-900">
                      {usuarioSeleccionado.favoritos?.length || 0} destinos
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Fecha de Registro
                    </label>
                    <p className="text-gray-900">
                      {new Date(usuarioSeleccionado.fechaRegistro).toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => iniciarEdicion(usuarioSeleccionado)}
                    className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  >
                    Editar Usuario
                  </button>
                </div>
              ) : (
                <form onSubmit={guardarCambios} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Nombre
                    </label>
                    <input
                      type="text"
                      value={formulario.nombre}
                      onChange={(e) =>
                        setFormulario({ ...formulario, nombre: e.target.value })
                      }
                      className="border px-3 py-2 w-full rounded text-gray-800"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Correo
                    </label>
                    <input
                      type="email"
                      value={formulario.correo}
                      onChange={(e) =>
                        setFormulario({ ...formulario, correo: e.target.value })
                      }
                      className="border px-3 py-2 w-full rounded text-gray-800"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Rol
                    </label>
                    <select
                      value={formulario.rol}
                      onChange={(e) =>
                        setFormulario({ ...formulario, rol: e.target.value })
                      }
                      className="border px-3 py-2 w-full rounded text-gray-800"
                      required
                    >
                      <option value="usuario">Usuario</option>
                      <option value="admin">Admin</option>
                      <option value="editor">Editor</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                    >
                      💾 Guardar Cambios
                    </button>
                    <button
                      type="button"
                      onClick={cerrarModal}
                      className="flex-1 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
