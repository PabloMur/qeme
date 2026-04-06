import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAdminDb } from "@/lib/firebase/admin";
import { Timestamp } from "firebase-admin/firestore";
import type { MantenimientoCreateInput } from "@/types";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getAdminDb();
  const { searchParams } = new URL(req.url);
  const ordenId = searchParams.get("ordenId");
  const equipoId = searchParams.get("equipoId");

  let query = db.collection("mantenimientos").orderBy("createdAt", "desc") as FirebaseFirestore.Query;
  if (ordenId) query = query.where("ordenId", "==", ordenId);
  if (equipoId) query = query.where("equipoId", "==", equipoId);

  const snap = await query.get();
  const data = snap.docs.map((d) => {
    const doc = d.data();
    return {
      id: d.id,
      ...doc,
      fecha: doc.fecha instanceof Timestamp ? doc.fecha.toDate().toISOString() : doc.fecha,
      createdAt: doc.createdAt instanceof Timestamp ? doc.createdAt.toDate().toISOString() : doc.createdAt,
    };
  });
  return NextResponse.json({ data });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body: MantenimientoCreateInput = await req.json();

  if (!body.ordenId || !body.equipoId || !body.notas || !body.fecha) {
    return NextResponse.json({ error: "Faltan campos requeridos" }, { status: 400 });
  }

  const db = getAdminDb();
  const now = Timestamp.now();

  const ref = await db.collection("mantenimientos").add({
    ...body,
    fecha: Timestamp.fromDate(new Date(body.fecha)),
    createdAt: now,
  });

  // Update orden estado to finalizado if not already
  await db.collection("ordenes").doc(body.ordenId).update({
    estado: "finalizado",
    updatedAt: now,
    fechaFinalizacion: now,
  });

  const created = await ref.get();
  const data = created.data()!;
  return NextResponse.json({
    data: {
      id: created.id,
      ...data,
      fecha: data.fecha instanceof Timestamp ? data.fecha.toDate().toISOString() : data.fecha,
      createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt,
    },
  }, { status: 201 });
}
