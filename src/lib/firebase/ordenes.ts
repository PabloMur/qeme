import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  query,
  orderBy,
  where,
  serverTimestamp,
  Timestamp,
  limit,
} from "firebase/firestore";
import { db } from "./config";
import type { Orden, OrdenCreateInput, EstadoOrden } from "@/types";
import { getEquipoById } from "./equipos";

const COLLECTION = "ordenes";

function fromFirestore(id: string, data: Record<string, unknown>): Orden {
  return {
    id,
    tipo: data.tipo as Orden["tipo"],
    equipoId: data.equipoId as string,
    equipoNombre: data.equipoNombre as string,
    equipoTag: data.equipoTag as string | undefined,
    descripcion: data.descripcion as string,
    prioridad: data.prioridad as Orden["prioridad"],
    tecnicoAsignado: data.tecnicoAsignado as string,
    estado: data.estado as EstadoOrden,
    createdAt:
      data.createdAt instanceof Timestamp
        ? data.createdAt.toDate().toISOString()
        : (data.createdAt as string),
    updatedAt:
      data.updatedAt instanceof Timestamp
        ? data.updatedAt.toDate().toISOString()
        : (data.updatedAt as string),
    fechaFinalizacion:
      data.fechaFinalizacion instanceof Timestamp
        ? data.fechaFinalizacion.toDate().toISOString()
        : (data.fechaFinalizacion as string | undefined),
    tiempoResolucionHs: data.tiempoResolucionHs as number | undefined,
  };
}

export async function getOrdenes(): Promise<Orden[]> {
  const q = query(collection(db, COLLECTION), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => fromFirestore(d.id, d.data()));
}

export async function getOrdenById(id: string): Promise<Orden | null> {
  const snap = await getDoc(doc(db, COLLECTION, id));
  if (!snap.exists()) return null;
  return fromFirestore(snap.id, snap.data());
}

export async function getOrdenesByEquipo(equipoId: string): Promise<Orden[]> {
  const q = query(
    collection(db, COLLECTION),
    where("equipoId", "==", equipoId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => fromFirestore(d.id, d.data()));
}

export async function createOrden(input: OrdenCreateInput): Promise<Orden> {
  const equipo = await getEquipoById(input.equipoId);
  if (!equipo) throw new Error(`Equipo ${input.equipoId} no encontrado`);

  const now = serverTimestamp();
  const ref = await addDoc(collection(db, COLLECTION), {
    ...input,
    equipoNombre: equipo.nombre,
    equipoTag: equipo.tag ?? null,
    estado: "pendiente" as EstadoOrden,
    createdAt: now,
    updatedAt: now,
  });
  const created = await getDoc(ref);
  return fromFirestore(created.id, created.data()!);
}

export async function updateOrdenEstado(
  id: string,
  estado: EstadoOrden
): Promise<void> {
  const ref = doc(db, COLLECTION, id);
  const updateData: Record<string, unknown> = {
    estado,
    updatedAt: serverTimestamp(),
  };

  if (estado === "finalizado") {
    const snap = await getDoc(ref);
    const data = snap.data();
    if (data) {
      const createdAt =
        data.createdAt instanceof Timestamp
          ? data.createdAt.toDate()
          : new Date(data.createdAt);
      const now = new Date();
      const diffMs = now.getTime() - createdAt.getTime();
      updateData.tiempoResolucionHs = Math.round(diffMs / (1000 * 60 * 60));
      updateData.fechaFinalizacion = serverTimestamp();
    }
  }

  await updateDoc(ref, updateData);
}

export async function getOrdenesRecientes(n = 5): Promise<Orden[]> {
  const q = query(
    collection(db, COLLECTION),
    orderBy("createdAt", "desc"),
    limit(n)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => fromFirestore(d.id, d.data()));
}

export async function getOrdenesStats(): Promise<{
  pendientes: number;
  en_proceso: number;
  finalizadas: number;
  preventivas: number;
  correctivas: number;
  tiempoPromedioHs: number;
}> {
  const snap = await getDocs(collection(db, COLLECTION));
  let pendientes = 0, en_proceso = 0, finalizadas = 0;
  let preventivas = 0, correctivas = 0;
  let totalTiempo = 0, countTiempo = 0;

  snap.docs.forEach((d) => {
    const data = d.data();
    if (data.estado === "pendiente") pendientes++;
    else if (data.estado === "en_proceso") en_proceso++;
    else if (data.estado === "finalizado") finalizadas++;

    if (data.tipo === "preventivo") preventivas++;
    else correctivas++;

    if (data.tiempoResolucionHs) {
      totalTiempo += data.tiempoResolucionHs as number;
      countTiempo++;
    }
  });

  return {
    pendientes,
    en_proceso,
    finalizadas,
    preventivas,
    correctivas,
    tiempoPromedioHs: countTiempo > 0 ? Math.round(totalTiempo / countTiempo) : 0,
  };
}
