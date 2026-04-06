"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft, Wrench, MapPin, Calendar, Tag,
  Plus, ClipboardList, ChevronRight, Pencil,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import {
  ESTADO_EQUIPO_COLORS, ESTADO_EQUIPO_LABELS,
  ESTADO_ORDEN_COLORS, ESTADO_ORDEN_LABELS,
  PRIORIDAD_COLORS, PRIORIDAD_LABELS,
  TIPO_EQUIPO_LABELS, TIPO_ORDEN_LABELS,
  formatDate, formatRelative,
} from "@/lib/utils";
import type { Equipo, Orden, EstadoEquipo } from "@/types";

export default function EquipoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [equipo, setEquipo] = useState<Equipo | null>(null);
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingEstado, setUpdatingEstado] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(`/api/equipos/${id}`).then((r) => r.json()),
      fetch(`/api/ordenes?equipoId=${id}`).then((r) => r.json()),
    ]).then(([eq, ord]) => {
      setEquipo(eq.data);
      setOrdenes(ord.data ?? []);
      setLoading(false);
    });
  }, [id]);

  async function updateEstado(estado: EstadoEquipo) {
    setUpdatingEstado(true);
    await fetch(`/api/equipos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado }),
    });
    setEquipo((prev) => prev ? { ...prev, estado } : prev);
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

  if (!equipo) return <p className="text-sm text-gray-500">Equipo no encontrado.</p>;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link href="/equipos">
            <Button variant="ghost" size="sm" className="mt-0.5">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">{equipo.nombre}</h1>
            <div className="flex items-center gap-3 mt-1">
              {equipo.tag && (
                <span className="text-xs font-mono text-gray-400">{equipo.tag}</span>
              )}
              <Badge className={ESTADO_EQUIPO_COLORS[equipo.estado]} dot>
                {ESTADO_EQUIPO_LABELS[equipo.estado]}
              </Badge>
            </div>
          </div>
        </div>
        <Link href={`/ordenes/nueva?equipoId=${equipo.id}`}>
          <Button variant="primary" size="sm">
            <Plus className="h-4 w-4" />
            Nueva orden
          </Button>
        </Link>
      </div>

      {/* Info card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Información del equipo</CardTitle>
            <button className="text-xs text-gray-400 hover:text-gray-700 flex items-center gap-1 transition-colors">
              <Pencil className="h-3.5 w-3.5" />
              Editar
            </button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            <div>
              <p className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                <Wrench className="h-3 w-3" /> Tipo
              </p>
              <p className="text-sm font-medium text-gray-900">{TIPO_EQUIPO_LABELS[equipo.tipo]}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                <MapPin className="h-3 w-3" /> Ubicación
              </p>
              <p className="text-sm font-medium text-gray-900">{equipo.ubicacion}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                <Calendar className="h-3 w-3" /> Instalación
              </p>
              <p className="text-sm font-medium text-gray-900">{formatDate(equipo.fechaInstalacion)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-2">Estado</p>
              <Select
                options={[
                  { value: "activo", label: "Activo" },
                  { value: "en_mantenimiento", label: "En mantenimiento" },
                  { value: "fuera_de_servicio", label: "Fuera de servicio" },
                ]}
                value={equipo.estado}
                onChange={(e) => updateEstado(e.target.value as EstadoEquipo)}
                disabled={updatingEstado}
                className="text-xs py-1"
              />
            </div>
          </div>
          {equipo.descripcion && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500 mb-1">Descripción</p>
              <p className="text-sm text-gray-700">{equipo.descripcion}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Historial órdenes */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Historial de órdenes ({ordenes.length})</CardTitle>
            <Link href={`/ordenes/nueva?equipoId=${equipo.id}`}>
              <button className="text-xs text-gray-400 hover:text-gray-700 flex items-center gap-1 transition-colors">
                <Plus className="h-3.5 w-3.5" /> Nueva
              </button>
            </Link>
          </div>
        </CardHeader>
        <div className="divide-y divide-gray-50">
          {ordenes.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-gray-400">
              Sin órdenes registradas para este equipo.
            </div>
          ) : (
            ordenes.map((o) => (
              <Link key={o.id} href={`/ordenes/${o.id}`}>
                <div className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors group">
                  <div className="h-8 w-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                    <ClipboardList className="h-4 w-4 text-gray-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium text-gray-900 truncate">{o.descripcion}</p>
                      <span className="text-xs text-gray-400">{TIPO_ORDEN_LABELS[o.tipo]}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className={ESTADO_ORDEN_COLORS[o.estado]}>
                        {ESTADO_ORDEN_LABELS[o.estado]}
                      </Badge>
                      <Badge className={PRIORIDAD_COLORS[o.prioridad]} dot>
                        {PRIORIDAD_LABELS[o.prioridad]}
                      </Badge>
                      <span className="text-xs text-gray-400">{formatRelative(o.createdAt)}</span>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-gray-600 shrink-0" />
                </div>
              </Link>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
