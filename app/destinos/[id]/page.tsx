"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "../../componentes/DashboardLayout";

interface Destino {
  _id: string;
  nombre: string;
  pais: string;
  descripcion: string;
  categoria: {
    _id: string;
    nombre: string;
    descripcion: string;
  };
  ratingPromedio: number;
  coordenadas?: {
    lat: number;
    lng: number;
  };
  createdAt: string;
}

interface Comentario {
  _id: string;
  usuario: {
    _id: string;
    nombre: string;
    correo: string;
  };
  comentario: string;
  rating: number;
  createdAt: string;
  updatedAt: string;
}

export default function DestinoDetalle({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [destino, setDestino] = useState<Destino | null>(null);
  const [comentarios, setComentarios] = useState<Comentario[]>([]);
  const [loading, setLoading] = useState(true);
  const [editando, setEditando] = useState(false);
  const [esFavorito, setEsFavorito] = useState(false);
  const [favoritoId, setFavoritoId] = useState<string | null>(null);
  const [editandoRating, setEditandoRating] = useState(false);
  const [nuevoRating, setNuevoRating] = useState(0);
  const [nuevoComentario, setNuevoComentario] = useState({
    comentario: "",
  });
  const [editandoComentarioId, setEditandoComentarioId] = useState<string | null>(null);
  const [formulario, setFormulario] = useState({
    nombre: "",
    pais: "",
    descripcion: "",
    lat: "",
    lng: "",
  });

  useEffect(() => {
    cargarDestino();
    cargarComentarios();
    verificarFavorito();
  }, [params.id]);

  async function cargarDestino() {
    try {
      const res = await fetch(`/api/destinos/${params.id}`);
      if (res.ok) {
        const data = await res.json();
        setDestino(data);
        setNuevoRating(data.ratingPromedio);
        setFormulario({
          nombre: data.nombre,
          pais: data.pais,
          descripcion: data.descripcion,
          lat: data.coordenadas?.lat?.toString() || "",
          lng: data.coordenadas?.lng?.toString() || "",
        });
      }
    } catch (error) {
      console.error("Error cargando destino:", error);
    } finally {
      setLoading(false);
    }
  }

  async function verificarFavorito() {
    try {
      const res = await fetch("/api/favoritos");
      if (res.ok) {
        const favoritos = await res.json();
        const fav = favoritos.find((f: any) => f.destino._id === params.id);
        if (fav) {
          setEsFavorito(true);
          setFavoritoId(fav._id);
        }
      }
    } catch (error) {
      console.error("Error verificando favorito:", error);
    }
  }

  async function toggleFavorito() {
    try {
      if (esFavorito && favoritoId) {
        const res = await fetch(`/api/favoritos/${favoritoId}`, {
          method: "DELETE",
        });
        if (res.ok) {
          setEsFavorito(false);
          setFavoritoId(null);
        }
      } else {
        const res = await fetch("/api/favoritos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            usuario: "675550bae6a969385eb5ede5", // TODO: Obtener del usuario actual
            destino: params.id,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          setEsFavorito(true);
          setFavoritoId(data._id);
        }
      }
    } catch (error) {
      console.error("Error con favorito:", error);
    }
  }

  async function actualizarRating(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch(`/api/destinos/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ratingPromedio: nuevoRating }),
      });
      if (res.ok) {
        setEditandoRating(false);
        cargarDestino();
      }
    } catch (error) {
      console.error("Error actualizando rating:", error);
    }
  }

  async function actualizarDestino(e: React.FormEvent) {
    e.preventDefault();
    try {
      const body: any = {
        nombre: formulario.nombre,
        pais: formulario.pais,
        descripcion: formulario.descripcion,
      };

      if (formulario.lat && formulario.lng) {
        body.coordenadas = {
          lat: parseFloat(formulario.lat),
          lng: parseFloat(formulario.lng),
        };
      }

      const res = await fetch(`/api/destinos/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setEditando(false);
        cargarDestino();
      }
    } catch (error) {
      console.error("Error actualizando destino:", error);
    }
  }

  async function eliminarDestino() {
    if (!confirm("¿Estás seguro de eliminar este destino?")) return;
    try {
      const res = await fetch(`/api/destinos/${params.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Error eliminando destino:", error);
    }
  }

  async function cargarComentarios() {
    try {
      const res = await fetch(`/api/comentarios?destino=${params.id}`);
      if (res.ok) {
        const data = await res.json();
        setComentarios(data);
      }
    } catch (error) {
      console.error("Error cargando comentarios:", error);
    }
  }

  async function agregarComentario(e: React.FormEvent) {
    e.preventDefault();
    try {
      const usuarioStr = localStorage.getItem("usuario");
      if (!usuarioStr) {
        alert("Debes iniciar sesión para comentar");
        return;
      }
      const usuario = JSON.parse(usuarioStr);

      const res = await fetch("/api/comentarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usuario: usuario._id,
          destino: params.id,
          comentario: nuevoComentario.comentario,
          rating: 5,
        }),
      });
      
      if (res.ok) {
        setNuevoComentario({ comentario: "" });
        cargarComentarios();
      }
    } catch (error) {
      console.error("Error agregando comentario:", error);
    }
  }

  async function eliminarComentario(comentarioId: string) {
    if (!confirm("¿Eliminar este comentario?")) return;
    try {
      const res = await fetch(`/api/comentarios/${comentarioId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        cargarComentarios();
      }
    } catch (error) {
      console.error("Error eliminando comentario:", error);
    }
  }

  function puedeEditarComentario(comentario: Comentario): boolean {
    const usuarioStr = localStorage.getItem("usuario");
    if (!usuarioStr) return false;
    const usuario = JSON.parse(usuarioStr);
    return comentario.usuario._id === usuario._id;
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-600">Cargando destino...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!destino) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-gray-600 text-xl mb-4">Destino no encontrado</p>
            <button
              onClick={() => router.push("/dashboard")}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Volver al Dashboard
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => router.push("/dashboard")}
          className="mb-4 text-blue-600 hover:text-blue-800 flex items-center gap-2"
        >
          ← Volver a destinos
        </button>

        <div className="bg-white p-6 rounded-lg shadow">
          {!editando ? (
            <>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-800 mb-2">{destino.nombre}</h1>
                  <p className="text-gray-600 text-lg"> {destino.pais}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={toggleFavorito}
                    className={`px-4 py-2 rounded ${
                      esFavorito
                        ? "bg-yellow-500 text-white hover:bg-yellow-600"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}
                  >
                    {esFavorito ? " Favorito" : "☆ Agregar a Favoritos"}
                  </button>
                  <button
                    onClick={() => setEditando(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  >
                     Editar
                  </button>
                  <button
                    onClick={eliminarDestino}
                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                  >
                     Eliminar
                  </button>
                </div>
              </div>

              <div className="mb-4 flex items-center gap-4">
                <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded text-sm font-semibold">
                  {destino.categoria?.nombre || "Sin categoría"}
                </span>
                {!editandoRating ? (
                  <div className="flex items-center gap-2">
                    <span className="text-yellow-500 font-bold text-lg">
                      ⭐ {destino.ratingPromedio.toFixed(1)}
                    </span>
                    <button
                      onClick={() => setEditandoRating(true)}
                      className="text-xs text-blue-600 hover:text-blue-800"
                    >
                       Editar
                    </button>
                  </div>
                ) : (
                  <form onSubmit={actualizarRating} className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max="5"
                      step="0.1"
                      value={nuevoRating}
                      onChange={(e) => setNuevoRating(parseFloat(e.target.value))}
                      className="border px-2 py-1 w-20 rounded text-sm"
                    />
                    <button
                      type="submit"
                      className="bg-green-600 text-white px-2 py-1 rounded text-xs hover:bg-green-700"
                    >
                      ✓
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditandoRating(false);
                        setNuevoRating(destino.ratingPromedio);
                      }}
                      className="bg-gray-600 text-white px-2 py-1 rounded text-xs hover:bg-gray-700"
                    >
                      ✗
                    </button>
                  </form>
                )}
              </div>

              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-800 mb-2">Descripción</h2>
                <p className="text-gray-700 leading-relaxed">{destino.descripcion}</p>
              </div>

              {destino.coordenadas && (
                <div className="mb-6 bg-gray-50 p-4 rounded">
                  <h2 className="text-xl font-bold text-gray-800 mb-2"> Coordenadas</h2>
                  <p className="text-gray-700">
                    <span className="font-semibold">Latitud:</span> {destino.coordenadas.lat}
                    <br />
                    <span className="font-semibold">Longitud:</span> {destino.coordenadas.lng}
                  </p>
                </div>
              )}

              <div className="text-gray-500 text-sm mt-6 pt-4 border-t">
                Creado el: {new Date(destino.createdAt).toLocaleDateString()}
              </div>

              {/* Sección de Comentarios */}
              <div className="mt-8 pt-8 border-t">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Comentarios</h2>
                
                {/* Formulario para nuevo comentario */}
                <div className="bg-gray-50 p-4 rounded-lg mb-6">
                  <h3 className="font-bold text-gray-800 mb-3">Deja tu comentario</h3>
                  <form onSubmit={agregarComentario} className="space-y-3">
                    <textarea
                      placeholder="Escribe tu comentario..."
                      value={nuevoComentario.comentario}
                      onChange={(e) =>
                        setNuevoComentario({ ...nuevoComentario, comentario: e.target.value })
                      }
                      className="border px-3 py-2 w-full rounded text-gray-800"
                      rows={3}
                      required
                    />
                    <button
                      type="submit"
                      className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                      Publicar Comentario
                    </button>
                  </form>
                </div>

                {/* Lista de comentarios */}
                <div className="space-y-4">
                  {comentarios.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">
                      No hay comentarios aún. ¡Sé el primero en comentar!
                    </p>
                  ) : (
                    comentarios.map((comentario) => (
                      <div
                        key={comentario._id}
                        className="bg-white border rounded-lg p-4 hover:shadow-md transition"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-bold text-gray-800">{comentario.usuario.nombre}</p>
                            <p className="text-xs text-gray-500">
                              {new Date(comentario.createdAt).toLocaleDateString()} a las{" "}
                              {new Date(comentario.createdAt).toLocaleTimeString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {puedeEditarComentario(comentario) && (
                              <button
                                onClick={() => eliminarComentario(comentario._id)}
                                className="text-red-600 hover:text-red-800 text-sm"
                              >
                                🗑️
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-gray-700">{comentario.comentario}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          ) : (
            <form onSubmit={actualizarDestino} className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Editar Destino</h2>
              <div>
                <label className="block text-gray-700 mb-1 font-semibold">Nombre</label>
                <input
                  type="text"
                  placeholder="Nombre"
                  value={formulario.nombre}
                  onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })}
                  className="border px-3 py-2 w-full rounded text-gray-800"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 font-semibold">País</label>
                <input
                  type="text"
                  placeholder="País"
                  value={formulario.pais}
                  onChange={(e) => setFormulario({ ...formulario, pais: e.target.value })}
                  className="border px-3 py-2 w-full rounded text-gray-800"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 font-semibold">Descripción</label>
                <textarea
                  placeholder="Descripción"
                  value={formulario.descripcion}
                  onChange={(e) => setFormulario({ ...formulario, descripcion: e.target.value })}
                  className="border px-3 py-2 w-full rounded text-gray-800"
                  rows={5}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-1 font-semibold"> Coordenadas </label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-600 text-sm mb-1">Latitud</label>
                    <input
                      type="number"
                      step="any"
                      placeholder="Ej: -12.0464"
                      value={formulario.lat}
                      onChange={(e) => setFormulario({ ...formulario, lat: e.target.value })}
                      className="border px-3 py-2 w-full rounded text-gray-800"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-600 text-sm mb-1">Longitud</label>
                    <input
                      type="number"
                      step="any"
                      placeholder="Ej: -77.0428"
                      value={formulario.lng}
                      onChange={(e) => setFormulario({ ...formulario, lng: e.target.value })}
                      className="border px-3 py-2 w-full rounded text-gray-800"
                    />
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  Guardar Cambios
                </button>
                <button
                  type="button"
                  onClick={() => setEditando(false)}
                  className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
