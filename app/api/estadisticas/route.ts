import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Destino from "@/models/Destino";
import User from "@/models/user";
import Comentario from "@/models/Comentario";
import Favorito from "@/models/Favorito";
import Itinerario from "@/models/Itinerario";

export async function GET() {
  try {
    await connectDB();
    
    const [totalDestinos, totalUsuarios, totalComentarios, totalFavoritos, totalItinerarios] = await Promise.all([
      Destino.countDocuments(),
      User.countDocuments(),
      Comentario.countDocuments(),
      Favorito.countDocuments(),
      Itinerario.countDocuments(),
    ]);

    const estadisticas = [
      {
        _id: "1",
        nombre: "Total Destinos",
        valor: totalDestinos,
        detalles: {},
        fechaActualizacion: new Date().toISOString(),
      },
      {
        _id: "2",
        nombre: "Total Usuarios",
        valor: totalUsuarios,
        detalles: {},
        fechaActualizacion: new Date().toISOString(),
      },
      {
        _id: "3",
        nombre: "Total Comentarios",
        valor: totalComentarios,
        detalles: {},
        fechaActualizacion: new Date().toISOString(),
      },
      {
        _id: "4",
        nombre: "Total Favoritos",
        valor: totalFavoritos,
        detalles: {},
        fechaActualizacion: new Date().toISOString(),
      },
      {
        _id: "5",
        nombre: "Total Itinerarios",
        valor: totalItinerarios,
        detalles: {},
        fechaActualizacion: new Date().toISOString(),
      },
    ];

    return NextResponse.json(estadisticas, { status: 200 });
  } catch (error) {
    console.error("Error obteniendo estadísticas:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
