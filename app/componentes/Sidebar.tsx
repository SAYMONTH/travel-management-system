"use client";

import { useRouter, usePathname } from "next/navigation";
import { useState, useEffect } from "react";

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    const usuario = localStorage.getItem("usuario");
    if (usuario) {
      const userData = JSON.parse(usuario);
      setUserRole(userData.rol);
    }
  }, []);

  const menuItems = [
    { label: "Inicio", path: "/dashboard", icon: "" },
    { label: "Destinos", path: "/dashboard", icon: "" },
    { label: "Favoritos", path: "/favoritos", icon: "" },
    { label: "Itinerarios", path: "/itinerarios", icon: "" },
  ];

  const adminItems = [
    { label: "Categorías", path: "/admin/categorias", icon: "" },
    { label: "Reportes", path: "/admin/reportes", icon: "" },
    { label: "Usuarios", path: "/admin/usuarios", icon: "" },
  ];

  return (
    <aside className="w-64 bg-gray-800 text-white min-h-screen p-4">
      <div className="space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.path}
            onClick={() => router.push(item.path)}
            className={`w-full text-left px-4 py-3 rounded flex items-center gap-3 transition ${
              pathname === item.path
                ? "bg-blue-600"
                : "hover:bg-gray-700"
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {userRole === "admin" && (
        <div className="mt-8 pt-8 border-t border-gray-700">
          <p className="text-gray-400 text-sm mb-2 px-4">Administración</p>
          <div className="space-y-2">
            {adminItems.map((item) => (
              <button
                key={item.path}
                onClick={() => router.push(item.path)}
                className={`w-full text-left px-4 py-3 rounded flex items-center gap-3 transition ${
                  pathname === item.path
                    ? "bg-blue-600"
                    : "hover:bg-gray-700"
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
