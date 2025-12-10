"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterForm() {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [mensaje, setMensaje] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, correo, contrasena }),
    });

    const data = await res.json();

    if (!res.ok) {
      setMensaje(data.error);
      return;
    }

    router.push("/auth/login");
  };

  return (
    <form className="space-y-4 text-black" onSubmit={handleSubmit}>
      {mensaje && <p className="text-red-600">{mensaje}</p>}

      <input
        type="text"
        placeholder="Nombre"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        className="border px-3 py-2 rounded w-full"
      />

      <input
        type="email"
        placeholder="Correo"
        value={correo}
        onChange={(e) => setCorreo(e.target.value)}
        className="border px-3 py-2 rounded w-full"
      />

      <input
        type="password"
        placeholder="Contraseña"
        value={contrasena}
        onChange={(e) => setContrasena(e.target.value)}
        className="border px-3 py-2 rounded w-full"
      />

      <button className="bg-green-600 text-white w-full py-2 rounded">
        Registrarme
      </button>
    </form>
  );
}
