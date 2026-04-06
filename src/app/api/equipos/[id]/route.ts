import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAdminDb } from "@/lib/firebase/admin";
import { Timestamp } from "firebase-admin/firestore";
import type { EquipoCreateInput } from "@/types";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getAdminDb();
  const doc = await db.collection("equipos").doc(params.id).get();
  if (!doc.exists) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const data = doc.data()!;
  return NextResponse.json({
    data: {
      id: doc.id,
      ...data,
      fechaInstalacion:
        data.fechaInstalacion instanceof Timestamp
          ? data.fechaInstalacion.toDate().toISOString()
          : data.fechaInstalacion,
      createdAt:
        data.createdAt instanceof Timestamp
          ? data.createdAt.toDate().toISOString()
          : data.createdAt,
      updatedAt:
        data.updatedAt instanceof Timestamp
          ? data.updatedAt.toDate().toISOString()
          : data.updatedAt,
    },
  });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body: Partial<EquipoCreateInput> = await req.json();
  const db = getAdminDb();

  const updateData: Record<string, unknown> = {
    ...body,
    updatedAt: Timestamp.now(),
  };
  if (body.fechaInstalacion) {
    updateData.fechaInstalacion = Timestamp.fromDate(new Date(body.fechaInstalacion));
  }

  await db.collection("equipos").doc(params.id).update(updateData);
  return NextResponse.json({ success: true });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getAdminDb();
  await db.collection("equipos").doc(params.id).delete();
  return NextResponse.json({ success: true });
}
