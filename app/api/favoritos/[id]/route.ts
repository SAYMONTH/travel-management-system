import { NextResponse } from "next/server";
import Favorito from "@/models/Favorito";
import { connectDB } from "@/lib/db";

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    await Favorito.findByIdAndDelete(params.id);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("Error eliminando favorito:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
