import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAdminDb } from "@/lib/firebase/admin";
import { Timestamp } from "firebase-admin/firestore";
import type { OrdenCreateInput, Orden } from "@/types";

function fromDoc(id: string, data: FirebaseFirestore.DocumentData): Orden {
  return {
    id,
    tipo: data.tipo,
    equipoId: data.equipoId,
    equipoNombre: data.equipoNombre,
    equipoTag: data.equipoTag,
    descripcion: data.descripcion,
    prioridad: data.prioridad,
    tecnicoAsignado: data.tecnicoAsignado,
    estado: data.estado,
    createdAt:
      data.createdAt instanceof Timestamp
        ? data.createdAt.toDate().toISOString()
        : data.createdAt,
    updatedAt:
      data.updatedAt instanceof Timestamp
        ? data.updatedAt.toDate().toISOString()
        : data.updatedAt,
    fechaFinalizacion:
      data.fechaFinalizacion instanceof Timestamp
        ? data.fechaFinalizacion.toDate().toISOString()
        : data.fechaFinalizacion,
    tiempoResolucionHs: data.tiempoResolucionHs,
  };
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getAdminDb();
  const { searchParams } = new URL(req.url);
  const equipoId = searchParams.get("equipoId");

  let query = db.collection("ordenes").orderBy("createdAt", "desc") as FirebaseFirestore.Query;
  if (equipoId) query = query.where("equipoId", "==", equipoId);

  const snap = await query.get();
  const ordenes = snap.docs.map((d) => fromDoc(d.id, d.data()));
  return NextResponse.json({ data: ordenes });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body: OrdenCreateInput = await req.json();

  if (!body.tipo || !body.equipoId || !body.descripcion || !body.prioridad || !body.tecnicoAsignado) {
    return NextResponse.json({ error: "Faltan campos requeridos" }, { status: 400 });
  }

  const db = getAdminDb();

  // Fetch equipo name (denormalize)
  const equipoDoc = await db.collection("equipos").doc(body.equipoId).get();
  if (!equipoDoc.exists) {
    return NextResponse.json({ error: "Equipo no encontrado" }, { status: 404 });
  }
  const equipoData = equipoDoc.data()!;

  const now = Timestamp.now();
  const ref = await db.collection("ordenes").add({
    ...body,
    equipoNombre: equipoData.nombre,
    equipoTag: equipoData.tag ?? null,
    estado: "pendiente",
    createdAt: now,
    updatedAt: now,
  });

  const created = await ref.get();
  return NextResponse.json({ data: fromDoc(created.id, created.data()!) }, { status: 201 });
}
