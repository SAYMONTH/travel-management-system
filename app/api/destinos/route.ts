import { NextResponse } from "next/server";
import Destino from "@/models/Destino";
import { connectDB } from "@/lib/db";

export async function GET() {
  try {
    await connectDB();
    const destinos = await Destino.find().populate("categoria");
    return NextResponse.json(destinos, { status: 200 });
  } catch (error) {
    console.error("Error obteniendo destinos:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();

    const { nombre, pais, descripcion, categoria, imagenes, coordenadas } = body;

    const nuevoDestino = await Destino.create({
      nombre,
      pais,
      descripcion,
      categoria,
      imagenes: imagenes || [],
      coordenadas,
    });

    return NextResponse.json(nuevoDestino, { status: 201 });
  } catch (error) {
    console.error("Error creando destino:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
