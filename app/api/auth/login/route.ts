import { NextResponse } from "next/server";
import User from "@/models/user";
import { connectDB } from "@/lib/db";

export async function POST(req: Request) {
  await connectDB();
  const { correo, contrasena } = await req.json();

  if (!correo || !contrasena)
    return NextResponse.json(
      { error: "Correo y contraseña son obligatorios." },
      { status: 400 }
    );

  const usuario = await User.findOne({ correo });

  if (!usuario)
    return NextResponse.json({ error: "Usuario no existe." }, { status: 404 });

  if (usuario.contrasena !== contrasena)
    return NextResponse.json({ error: "Contraseña incorrecta." }, { status: 401 });

  const usuarioSeguro = {
    _id: usuario._id,
    nombre: usuario.nombre,
    correo: usuario.correo,
    rol: usuario.rol,
  };

  return NextResponse.json({ mensaje: "Login correcto", usuario: usuarioSeguro }, { status: 200 });
}
