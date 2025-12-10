import { NextResponse } from "next/server";
import Destino from "@/models/Destino";
import { connectDB } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const destino = await Destino.findById(params.id).populate("categoria");

    if (!destino) {
      return NextResponse.json(
        { error: "Destino no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(destino, { status: 200 });
  } catch (error) {
    console.error("Error obteniendo destino:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    const body = await req.json();

    const destinoActualizado = await Destino.findByIdAndUpdate(
      params.id,
      body,
      { new: true }
    );

    if (!destinoActualizado) {
      return NextResponse.json(
        { error: "Destino no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(destinoActualizado, { status: 200 });
  } catch (error) {
    console.error("Error actualizando destino:", error);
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

    const destinoEliminado = await Destino.findByIdAndDelete(params.id);

    if (!destinoEliminado) {
      return NextResponse.json(
        { error: "Destino no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { mensaje: "Destino eliminado correctamente" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error eliminando destino:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
