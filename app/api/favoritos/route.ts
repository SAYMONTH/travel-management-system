import { NextResponse } from "next/server";
import Favorito from "@/models/Favorito";
import { connectDB } from "@/lib/db";

export async function GET() {
  try {
    await connectDB();
    // TODO: Filtrar por usuario autenticado
    const favoritos = await Favorito.find()
      .populate({
        path: "destino",
        populate: { path: "categoria" },
      })
      .sort({ fechaAgregado: -1 });
    return NextResponse.json(favoritos, { status: 200 });
  } catch (error) {
    console.error("Error obteniendo favoritos:", error);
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
    const { usuario, destino } = body;

    const nuevoFavorito = await Favorito.create({
      usuario,
      destino,
      fechaAgregado: new Date(),
    });

    return NextResponse.json(nuevoFavorito, { status: 201 });
  } catch (error) {
    console.error("Error creando favorito:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
