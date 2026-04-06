import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "./config";
import type { Equipo, EquipoCreateInput } from "@/types";

const COLLECTION = "equipos";

function fromFirestore(id: string, data: Record<string, unknown>): Equipo {
  return {
    id,
    nombre: data.nombre as string,
    tipo: data.tipo as Equipo["tipo"],
    ubicacion: data.ubicacion as string,
    estado: data.estado as Equipo["estado"],
    fechaInstalacion:
      data.fechaInstalacion instanceof Timestamp
        ? data.fechaInstalacion.toDate().toISOString()
        : (data.fechaInstalacion as string),
    descripcion: data.descripcion as string | undefined,
    tag: data.tag as string | undefined,
    createdAt:
      data.createdAt instanceof Timestamp
        ? data.createdAt.toDate().toISOString()
        : (data.createdAt as string),
    updatedAt:
      data.updatedAt instanceof Timestamp
        ? data.updatedAt.toDate().toISOString()
        : (data.updatedAt as string),
  };
}

export async function getEquipos(): Promise<Equipo[]> {
  const q = query(collection(db, COLLECTION), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => fromFirestore(d.id, d.data()));
}

export async function getEquipoById(id: string): Promise<Equipo | null> {
  const snap = await getDoc(doc(db, COLLECTION, id));
  if (!snap.exists()) return null;
  return fromFirestore(snap.id, snap.data());
}

export async function createEquipo(input: EquipoCreateInput): Promise<Equipo> {
  const now = serverTimestamp();
  const ref = await addDoc(collection(db, COLLECTION), {
    ...input,
    fechaInstalacion: Timestamp.fromDate(new Date(input.fechaInstalacion)),
    createdAt: now,
    updatedAt: now,
  });
  const created = await getDoc(ref);
  return fromFirestore(created.id, created.data()!);
}

export async function updateEquipo(
  id: string,
  input: Partial<EquipoCreateInput>
): Promise<void> {
  const ref = doc(db, COLLECTION, id);
  const updateData: Record<string, unknown> = {
    ...input,
    updatedAt: serverTimestamp(),
  };
  if (input.fechaInstalacion) {
    updateData.fechaInstalacion = Timestamp.fromDate(
      new Date(input.fechaInstalacion)
    );
  }
  await updateDoc(ref, updateData);
}

export async function deleteEquipo(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}

export async function getEquiposConMasFallas(
  limit = 5
): Promise<Array<{ equipoId: string; equipoNombre: string; cantidad: number }>> {
  const snap = await getDocs(
    query(
      collection(db, "ordenes"),
      where("tipo", "==", "correctivo"),
      orderBy("createdAt", "desc")
    )
  );

  const counts: Record<string, { nombre: string; count: number }> = {};
  snap.docs.forEach((d) => {
    const data = d.data();
    const eid = data.equipoId as string;
    if (!counts[eid]) counts[eid] = { nombre: data.equipoNombre as string, count: 0 };
    counts[eid].count++;
  });

  return Object.entries(counts)
    .map(([equipoId, v]) => ({
      equipoId,
      equipoNombre: v.nombre,
      cantidad: v.count,
    }))
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, limit);
}
