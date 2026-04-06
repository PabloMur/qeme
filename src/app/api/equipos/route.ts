import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAdminDb } from "@/lib/firebase/admin";
import type { EquipoCreateInput, Equipo } from "@/types";
import { Timestamp } from "firebase-admin/firestore";

function fromDoc(id: string, data: FirebaseFirestore.DocumentData): Equipo {
  return {
    id,
    nombre: data.nombre,
    tipo: data.tipo,
    ubicacion: data.ubicacion,
    estado: data.estado,
    fechaInstalacion:
      data.fechaInstalacion instanceof Timestamp
        ? data.fechaInstalacion.toDate().toISOString()
        : data.fechaInstalacion,
    descripcion: data.descripcion,
    tag: data.tag,
    createdAt:
      data.createdAt instanceof Timestamp
        ? data.createdAt.toDate().toISOString()
        : data.createdAt,
    updatedAt:
      data.updatedAt instanceof Timestamp
        ? data.updatedAt.toDate().toISOString()
        : data.updatedAt,
  };
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getAdminDb();
  const snap = await db.collection("equipos").orderBy("createdAt", "desc").get();
  const equipos = snap.docs.map((d) => fromDoc(d.id, d.data()));
  return NextResponse.json({ data: equipos });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body: EquipoCreateInput = await req.json();

  if (!body.nombre || !body.tipo || !body.ubicacion || !body.estado) {
    return NextResponse.json({ error: "Faltan campos requeridos" }, { status: 400 });
  }

  const db = getAdminDb();
  const now = Timestamp.now();
  const ref = await db.collection("equipos").add({
    ...body,
    fechaInstalacion: Timestamp.fromDate(new Date(body.fechaInstalacion)),
    createdAt: now,
    updatedAt: now,
  });

  const created = await ref.get();
  return NextResponse.json({ data: fromDoc(created.id, created.data()!) }, { status: 201 });
}
