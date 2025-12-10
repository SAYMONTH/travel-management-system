"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [mensaje, setMensaje] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMensaje("");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ correo, contrasena }),
    });

    const data = await res.json();
    if (!res.ok) return setMensaje(data.error);

    // Guardar usuario en localStorage
    localStorage.setItem("usuario", JSON.stringify(data.usuario));

    router.push("/dashboard");
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {mensaje && <p className="text-red-600">{mensaje}</p>}

      <input
        type="email"
        placeholder="Correo"
        value={correo}
        onChange={(e) => setCorreo(e.target.value)}
        className="border px-3 py-2 w-full rounded"
      />

      <input
        type="password"
        placeholder="Contraseña"
        value={contrasena}
        onChange={(e) => setContrasena(e.target.value)}
        className="border px-3 py-2 w-full rounded"
      />

      <button className="bg-blue-600 text-white py-2 rounded w-full">
        Iniciar Sesión
      </button>
    </form>
  );
}
