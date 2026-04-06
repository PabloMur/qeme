import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAdminDb } from "@/lib/firebase/admin";
import { Timestamp } from "firebase-admin/firestore";
import type { DashboardData, AlertaEquipo, Orden } from "@/types";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getAdminDb();

  const [equiposSnap, ordenesSnap, mantenimientosSnap] = await Promise.all([
    db.collection("equipos").get(),
    db.collection("ordenes").orderBy("createdAt", "desc").get(),
    db.collection("mantenimientos").get(),
  ]);

  // ── KPIs equipos ──
  let equiposActivos = 0, equiposEnMantenimiento = 0, equiposFueraDeServicio = 0;
  equiposSnap.docs.forEach((d) => {
    const estado = d.data().estado;
    if (estado === "activo") equiposActivos++;
    else if (estado === "en_mantenimiento") equiposEnMantenimiento++;
    else if (estado === "fuera_de_servicio") equiposFueraDeServicio++;
  });

  // ── KPIs ordenes ──
  let pendientes = 0, en_proceso = 0, finalizadas = 0;
  let preventivas = 0, correctivas = 0;
  let totalTiempo = 0, countTiempo = 0;
  const fallas: Record<string, { nombre: string; count: number }> = {};

  ordenesSnap.docs.forEach((d) => {
    const data = d.data();
    if (data.estado === "pendiente") pendientes++;
    else if (data.estado === "en_proceso") en_proceso++;
    else if (data.estado === "finalizado") finalizadas++;

    if (data.tipo === "preventivo") preventivas++;
    else { correctivas++; }

    if (data.tiempoResolucionHs) {
      totalTiempo += data.tiempoResolucionHs as number;
      countTiempo++;
    }

    if (data.tipo === "correctivo") {
      if (!fallas[data.equipoId]) fallas[data.equipoId] = { nombre: data.equipoNombre, count: 0 };
      fallas[data.equipoId].count++;
    }
  });

  // ── Ordenes recientes (5) ──
  const ordenesRecientes: Orden[] = ordenesSnap.docs.slice(0, 5).map((d) => {
    const data = d.data();
    return {
      id: d.id,
      tipo: data.tipo,
      equipoId: data.equipoId,
      equipoNombre: data.equipoNombre,
      equipoTag: data.equipoTag,
      descripcion: data.descripcion,
      prioridad: data.prioridad,
      tecnicoAsignado: data.tecnicoAsignado,
      estado: data.estado,
      createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt,
      updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate().toISOString() : data.updatedAt,
      fechaFinalizacion: data.fechaFinalizacion instanceof Timestamp ? data.fechaFinalizacion.toDate().toISOString() : data.fechaFinalizacion,
      tiempoResolucionHs: data.tiempoResolucionHs,
    };
  });

  // ── Alertas simuladas ──
  const alertas: AlertaEquipo[] = [];
  equiposSnap.docs.forEach((d) => {
    const data = d.data();
    if (data.estado === "fuera_de_servicio") {
      alertas.push({
        equipoId: d.id,
        equipoNombre: data.nombre,
        tipo: "fuera_de_servicio",
        mensaje: `${data.nombre} está fuera de servicio`,
        prioridad: "alta",
      });
    } else if (data.estado === "en_mantenimiento") {
      alertas.push({
        equipoId: d.id,
        equipoNombre: data.nombre,
        tipo: "mantenimiento_pendiente",
        mensaje: `${data.nombre} está en mantenimiento activo`,
        prioridad: "media",
      });
    }
  });

  const dashboardData: DashboardData = {
    kpis: {
      totalEquipos: equiposSnap.size,
      equiposActivos,
      equiposEnMantenimiento,
      equiposFueraDeServicio,
      ordenesPendientes: pendientes,
      ordenesEnProceso: en_proceso,
      ordenesFinalizadas: finalizadas,
      totalMantenimientos: mantenimientosSnap.size,
      tiempoPromedioResolucionHs: countTiempo > 0 ? Math.round(totalTiempo / countTiempo) : 0,
    },
    mantenimientosPorTipo: [
      { tipo: "preventivo", cantidad: preventivas },
      { tipo: "correctivo", cantidad: correctivas },
    ],
    equiposConMasFallas: Object.entries(fallas)
      .map(([equipoId, v]) => ({ equipoId, equipoNombre: v.nombre, cantidadFallas: v.count }))
      .sort((a, b) => b.cantidadFallas - a.cantidadFallas)
      .slice(0, 5),
    alertas: alertas.slice(0, 10),
    ordenesRecientes,
  };

  return NextResponse.json({ data: dashboardData });
}
