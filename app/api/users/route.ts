import { NextResponse } from "next/server";
import User from "@/models/user";
import { connectDB } from "@/lib/db";

export async function GET() {
  try {
    await connectDB();
    const usuarios = await User.find().select("-password").sort({ fechaRegistro: -1 });
    return NextResponse.json(usuarios, { status: 200 });
  } catch (error) {
    console.error("Error obteniendo usuarios:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
