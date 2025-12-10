import { NextResponse } from "next/server";
import Categoria from "@/models/Categoria";
import { connectDB } from "@/lib/db";

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const body = await req.json();
    
    const categoriaActualizada = await Categoria.findByIdAndUpdate(
      params.id,
      body,
      { new: true }
    );

    if (!categoriaActualizada) {
      return NextResponse.json(
        { error: "Categoría no encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json(categoriaActualizada, { status: 200 });
  } catch (error) {
    console.error("Error actualizando categoría:", error);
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
    await Categoria.findByIdAndDelete(params.id);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("Error eliminando categoría:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
