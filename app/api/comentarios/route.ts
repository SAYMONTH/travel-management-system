import { NextResponse } from "next/server";
import Comentario from "@/models/Comentario";
import { connectDB } from "@/lib/db";

export async function GET(req: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const destinoId = searchParams.get("destino");

    let filtros: any = {};
    if (destinoId) filtros.destino = destinoId;

    const comentarios = await Comentario.find(filtros)
      .populate("usuario", "nombre correo")
      .sort({ createdAt: -1 });

    return NextResponse.json(comentarios, { status: 200 });
  } catch (error) {
    console.error("Error obteniendo comentarios:", error);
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
    const { usuario, destino, comentario, rating } = body;

    if (!usuario || !destino || !comentario || !rating) {
      return NextResponse.json(
        { error: "Todos los campos son obligatorios" },
        { status: 400 }
      );
    }

    const nuevo = await Comentario.create({
      usuario,
      destino,
      comentario,
      rating,
    });

    const comentarioCompleto = await Comentario.findById(nuevo._id).populate(
      "usuario",
      "nombre correo"
    );

    return NextResponse.json(comentarioCompleto, { status: 201 });
  } catch (error) {
    console.error("Error creando comentario:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
