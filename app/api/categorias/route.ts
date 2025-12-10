import { NextResponse } from "next/server";
import Categoria from "@/models/Categoria";
import { connectDB } from "@/lib/db";

export async function GET() {
  try {
    await connectDB();
    const categorias = await Categoria.find().sort({ nombre: 1 });
    return NextResponse.json(categorias, { status: 200 });
  } catch (error) {
    console.error("Error obteniendo categorías:", error);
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
    const { nombre, descripcion } = body;

    const nuevaCategoria = await Categoria.create({ nombre, descripcion });
    return NextResponse.json(nuevaCategoria, { status: 201 });
  } catch (error) {
    console.error("Error creando categoría:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
