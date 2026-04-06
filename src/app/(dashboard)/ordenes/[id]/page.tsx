"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Wrench, ClipboardList, ChevronRight, User, Clock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import {
  ESTADO_ORDEN_COLORS, ESTADO_ORDEN_LABELS,
  PRIORIDAD_COLORS, PRIORIDAD_LABELS,
  TIPO_ORDEN_LABELS, formatDate, formatDateTime,
} from "@/lib/utils";
import type { Orden, Mantenimiento, EstadoOrden } from "@/types";

export default function OrdenDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [orden, setOrden] = useState<Orden | null>(null);
  const [mantenimientos, setMantenimientos] = useState<Mantenimiento[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingEstado, setUpdatingEstado] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(`/api/ordenes/${id}`).then((r) => r.json()),
      fetch(`/api/mantenimientos?ordenId=${id}`).then((r) => r.json()),
    ]).then(([ord, mant]) => {
      setOrden(ord.data);
      setMantenimientos(mant.data ?? []);
      setLoading(false);
    });
  }, [id]);

  async function updateEstado(estado: EstadoOrden) {
    setUpdatingEstado(true);
    await fetch(`/api/ordenes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado }),
    });
    setOrden((prev) => prev ? { ...prev, estado } : prev);
    setUpdatingEstado(false);
  }

  if (loading) {
    return (
      <div className="space-y-4 max-w-4xl">
        <div className="h-7 w-48 bg-gray-200 animate-pulse rounded" />
        <div className="h-48 bg-gray-200 animate-pulse rounded-xl" />
      </div>
    );
  }

  if (!orden) return <p className="text-sm text-gray-500">Orden no encontrada.</p>;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link href="/ordenes">
            <Button variant="ghost" size="sm" className="mt-0.5">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-semibold text-gray-900">{orden.equipoNombre}</h1>
              <Badge className="text-xs text-gray-500 border-gray-200 bg-gray-50">
                {TIPO_ORDEN_LABELS[orden.tipo]}
              </Badge>
            </div>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <Badge className={ESTADO_ORDEN_COLORS[orden.estado]}>
                {ESTADO_ORDEN_LABELS[orden.estado]}
              </Badge>
              <Badge className={PRIORIDAD_COLORS[orden.prioridad]} dot>
                {PRIORIDAD_LABELS[orden.prioridad]}
              </Badge>
            </div>
          </div>
        </div>
        {orden.estado !== "finalizado" && (
          <Link href={`/mantenimiento/${id}`}>
            <Button variant="primary" size="sm">
              <ClipboardList className="h-4 w-4" />
              Registrar mantenimiento
            </Button>
          </Link>
        )}
      </div>

      {/* Details card */}
      <Card>
        <CardHeader>
          <CardTitle>Detalle de la orden</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-xs text-gray-500 mb-1">Descripción</p>
            <p className="text-sm text-gray-900">{orden.descripcion}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2 border-t border-gray-100">
            <div>
              <p className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                <User className="h-3 w-3" /> Técnico
              </p>
              <p className="text-sm font-medium">{orden.tecnicoAsignado}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                <Wrench className="h-3 w-3" /> Equipo
              </p>
              <Link href={`/equipos/${orden.equipoId}`} className="text-sm font-medium text-gray-900 hover:underline">
                {orden.equipoNombre}
                {orden.equipoTag && <span className="ml-1 text-xs font-mono text-gray-400">{orden.equipoTag}</span>}
              </Link>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                <Clock className="h-3 w-3" /> Apertura
              </p>
              <p className="text-sm">{formatDateTime(orden.createdAt)}</p>
            </div>
            {orden.fechaFinalizacion && (
              <div>
                <p className="text-xs text-gray-500 mb-1">Cierre</p>
                <p className="text-sm">{formatDateTime(orden.fechaFinalizacion)}</p>
              </div>
            )}
            {orden.tiempoResolucionHs !== undefined && (
              <div>
                <p className="text-xs text-gray-500 mb-1">Tiempo resolución</p>
                <p className="text-sm font-semibold">{orden.tiempoResolucionHs}h</p>
              </div>
            )}
          </div>

          {/* Estado change */}
          {orden.estado !== "finalizado" && (
            <div className="pt-3 border-t border-gray-100 flex items-center gap-3">
              <p className="text-xs text-gray-500">Cambiar estado:</p>
              <div className="flex gap-2">
                {(["pendiente", "en_proceso", "finalizado"] as EstadoOrden[])
                  .filter((s) => s !== orden.estado)
                  .map((s) => (
                    <Button
                      key={s}
                      variant="outline"
                      size="sm"
                      loading={updatingEstado}
                      onClick={() => updateEstado(s)}
                    >
                      {ESTADO_ORDEN_LABELS[s]}
                    </Button>
                  ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mantenimientos */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Registros de mantenimiento ({mantenimientos.length})</CardTitle>
            {orden.estado !== "finalizado" && (
              <Link href={`/mantenimiento/${id}`}>
                <button className="text-xs text-gray-400 hover:text-gray-700 transition-colors">
                  + Agregar registro
                </button>
              </Link>
            )}
          </div>
        </CardHeader>
        <div className="divide-y divide-gray-50">
          {mantenimientos.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="text-sm text-gray-400">Sin registros de mantenimiento.</p>
              {orden.estado !== "finalizado" && (
                <Link href={`/mantenimiento/${id}`}>
                  <Button variant="outline" size="sm" className="mt-3">
                    Registrar ahora
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            mantenimientos.map((m) => (
              <div key={m.id} className="px-6 py-4">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{m.tecnico}</p>
                    <p className="text-xs text-gray-400">{formatDateTime(m.fecha)}</p>
                  </div>
                  <Badge className="bg-green-50 text-green-700 border-green-200 shrink-0">
                    {m.checklist.filter((c) => c.completado).length}/{m.checklist.length} checks
                  </Badge>
                </div>

                {m.notas && (
                  <div className="bg-gray-50 rounded-lg px-3 py-2.5 mb-3">
                    <p className="text-xs text-gray-500 mb-1">Notas</p>
                    <p className="text-sm text-gray-700">{m.notas}</p>
                  </div>
                )}

                {m.checklist.length > 0 && (
                  <div className="space-y-1.5">
                    {m.checklist.map((item) => (
                      <div key={item.id} className="flex items-center gap-2 text-sm">
                        <div
                          className={`h-4 w-4 rounded border flex items-center justify-center shrink-0 ${
                            item.completado
                              ? "bg-gray-900 border-gray-900"
                              : "border-gray-300"
                          }`}
                        >
                          {item.completado && (
                            <svg className="h-2.5 w-2.5 text-white" fill="none" viewBox="0 0 12 12">
                              <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </div>
                        <span className={item.completado ? "text-gray-700" : "text-gray-400"}>
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
