import { NextResponse } from "next/server";
import Comentario from "@/models/Comentario";
import { connectDB } from "@/lib/db";

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const body = await req.json();

    const comentarioActualizado = await Comentario.findByIdAndUpdate(
      params.id,
      body,
      { new: true }
    ).populate("usuario", "nombre correo");

    if (!comentarioActualizado) {
      return NextResponse.json(
        { error: "Comentario no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(comentarioActualizado, { status: 200 });
  } catch (error) {
    console.error("Error actualizando comentario:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    await Comentario.findByIdAndDelete(params.id);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("Error eliminando comentario:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
