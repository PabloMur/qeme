import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAdminDb } from "@/lib/firebase/admin";
import { Timestamp } from "firebase-admin/firestore";
import type { EstadoOrden } from "@/types";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getAdminDb();
  const doc = await db.collection("ordenes").doc(params.id).get();
  if (!doc.exists) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const data = doc.data()!;
  return NextResponse.json({
    data: {
      id: doc.id,
      ...data,
      createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt,
      updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate().toISOString() : data.updatedAt,
      fechaFinalizacion: data.fechaFinalizacion instanceof Timestamp ? data.fechaFinalizacion.toDate().toISOString() : data.fechaFinalizacion,
    },
  });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { estado }: { estado: EstadoOrden } = await req.json();
  const db = getAdminDb();
  const ref = db.collection("ordenes").doc(params.id);

  const updateData: Record<string, unknown> = {
    estado,
    updatedAt: Timestamp.now(),
  };

  if (estado === "finalizado") {
    const snap = await ref.get();
    const data = snap.data();
    if (data) {
      const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(data.createdAt);
      const diffMs = Date.now() - createdAt.getTime();
      updateData.tiempoResolucionHs = Math.round(diffMs / (1000 * 60 * 60));
      updateData.fechaFinalizacion = Timestamp.now();
    }
  }

  await ref.update(updateData);
  return NextResponse.json({ success: true });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getAdminDb();
  await db.collection("ordenes").doc(params.id).delete();
  return NextResponse.json({ success: true });
}
