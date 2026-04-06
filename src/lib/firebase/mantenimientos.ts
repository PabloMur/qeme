import {
  collection,
  doc,
  getDocs,
  addDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "./config";
import type { Mantenimiento, MantenimientoCreateInput } from "@/types";

const COLLECTION = "mantenimientos";

function fromFirestore(id: string, data: Record<string, unknown>): Mantenimiento {
  return {
    id,
    ordenId: data.ordenId as string,
    equipoId: data.equipoId as string,
    notas: data.notas as string,
    checklist: (data.checklist ?? []) as Mantenimiento["checklist"],
    fecha:
      data.fecha instanceof Timestamp
        ? data.fecha.toDate().toISOString()
        : (data.fecha as string),
    tecnico: data.tecnico as string,
    createdAt:
      data.createdAt instanceof Timestamp
        ? data.createdAt.toDate().toISOString()
        : (data.createdAt as string),
  };
}

export async function getMantenimientosByOrden(
  ordenId: string
): Promise<Mantenimiento[]> {
  const q = query(
    collection(db, COLLECTION),
    where("ordenId", "==", ordenId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => fromFirestore(d.id, d.data()));
}

export async function getMantenimientosByEquipo(
  equipoId: string
): Promise<Mantenimiento[]> {
  const q = query(
    collection(db, COLLECTION),
    where("equipoId", "==", equipoId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => fromFirestore(d.id, d.data()));
}

export async function createMantenimiento(
  input: MantenimientoCreateInput
): Promise<Mantenimiento> {
  const now = serverTimestamp();
  const ref = await addDoc(collection(db, COLLECTION), {
    ...input,
    fecha: Timestamp.fromDate(new Date(input.fecha)),
    createdAt: now,
  });
  // Refresh to get server timestamps
  const { getDoc } = await import("firebase/firestore");
  const created = await getDoc(ref);
  return fromFirestore(created.id, created.data()!);
}

export async function getTotalMantenimientos(): Promise<number> {
  const snap = await getDocs(collection(db, COLLECTION));
  return snap.size;
}
