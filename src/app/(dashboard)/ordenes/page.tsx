"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Search, Filter, ChevronRight, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  ESTADO_ORDEN_COLORS, ESTADO_ORDEN_LABELS,
  PRIORIDAD_COLORS, PRIORIDAD_LABELS,
  TIPO_ORDEN_LABELS, formatRelative,
} from "@/lib/utils";
import type { Orden, EstadoOrden, PrioridadOrden } from "@/types";

const PRIORIDAD_ORDER: Record<PrioridadOrden, number> = {
  critica: 0,
  alta: 1,
  media: 2,
  baja: 3,
};

export default function OrdenesPage() {
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [estadoFilter, setEstadoFilter] = useState<EstadoOrden | "todos">("todos");

  useEffect(() => {
    fetch("/api/ordenes")
      .then((r) => r.json())
      .then((r) => { setOrdenes(r.data ?? []); setLoading(false); });
  }, []);

  async function updateEstado(id: string, estado: EstadoOrden) {
    await fetch(`/api/ordenes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado }),
    });
    setOrdenes((prev) =>
      prev.map((o) => (o.id === id ? { ...o, estado } : o))
    );
  }

  const filtered = ordenes
    .filter((o) => {
      const matchSearch =
        search === "" ||
        o.equipoNombre.toLowerCase().includes(search.toLowerCase()) ||
        o.descripcion.toLowerCase().includes(search.toLowerCase()) ||
        o.tecnicoAsignado.toLowerCase().includes(search.toLowerCase());
      const matchEstado = estadoFilter === "todos" || o.estado === estadoFilter;
      return matchSearch && matchEstado;
    })
    .sort((a, b) => PRIORIDAD_ORDER[a.prioridad] - PRIORIDAD_ORDER[b.prioridad]);

  const estadoCounts = ordenes.reduce(
    (acc, o) => {
      acc[o.estado] = (acc[o.estado] ?? 0) + 1;
      return acc;
    },
    {} as Record<EstadoOrden, number>
  );

  return (
    <div className="space-y-6 max-w-7xl">
      <PageHeader
        title="Órdenes de trabajo"
        description={`${ordenes.length} órdenes totales`}
        actions={
          <Link href="/ordenes/nueva">
            <Button variant="primary" size="md">
              <Plus className="h-4 w-4" />
              Nueva orden
            </Button>
          </Link>
        }
      />

      {/* Summary row */}
      <div className="grid grid-cols-3 gap-3">
        {(["pendiente", "en_proceso", "finalizado"] as EstadoOrden[]).map((e) => (
          <button
            key={e}
            onClick={() => setEstadoFilter(estadoFilter === e ? "todos" : e)}
            className={`p-4 rounded-xl border text-left transition-all ${
              estadoFilter === e
                ? "border-gray-900 bg-gray-900 text-white"
                : "border-gray-200 bg-white hover:border-gray-400"
            }`}
          >
            <p className={`text-2xl font-bold ${estadoFilter === e ? "text-white" : "text-gray-900"}`}>
              {estadoCounts[e] ?? 0}
            </p>
            <p className={`text-xs mt-0.5 ${estadoFilter === e ? "text-gray-300" : "text-gray-500"}`}>
              {ESTADO_ORDEN_LABELS[e]}
            </p>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por equipo, descripción o técnico..."
          className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-gray-900"
        />
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          {/* Desktop */}
          <Card className="hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Equipo</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Descripción</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Tipo</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Técnico</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Prioridad</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Estado</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Apertura</th>
                    <th className="px-6 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-sm text-gray-400">
                        Sin órdenes.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((o) => (
                      <tr key={o.id} className="hover:bg-gray-50 transition-colors group">
                        <td className="px-6 py-4">
                          <p className="font-medium text-gray-900">{o.equipoNombre}</p>
                          {o.equipoTag && (
                            <p className="text-xs text-gray-400 font-mono">{o.equipoTag}</p>
                          )}
                        </td>
                        <td className="px-6 py-4 text-gray-600 max-w-[180px] truncate">{o.descripcion}</td>
                        <td className="px-6 py-4 text-gray-600">{TIPO_ORDEN_LABELS[o.tipo]}</td>
                        <td className="px-6 py-4 text-gray-600">{o.tecnicoAsignado}</td>
                        <td className="px-6 py-4">
                          <Badge className={PRIORIDAD_COLORS[o.prioridad]} dot>
                            {PRIORIDAD_LABELS[o.prioridad]}
                          </Badge>
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={o.estado}
                            onChange={(e) => updateEstado(o.id, e.target.value as EstadoOrden)}
                            className="text-xs rounded-md border border-gray-200 bg-transparent py-1 px-2 focus:outline-none focus:ring-1 focus:ring-gray-400"
                          >
                            <option value="pendiente">Pendiente</option>
                            <option value="en_proceso">En proceso</option>
                            <option value="finalizado">Finalizado</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 text-gray-400 text-xs">{formatRelative(o.createdAt)}</td>
                        <td className="px-6 py-4">
                          <Link href={`/ordenes/${o.id}`}>
                            <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-gray-600" />
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile */}
          <div className="md:hidden space-y-3">
            {filtered.map((o) => (
              <Link key={o.id} href={`/ordenes/${o.id}`}>
                <Card className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-sm truncate">{o.equipoNombre}</p>
                      <p className="text-xs text-gray-500 truncate mt-0.5">{o.descripcion}</p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        <Badge className={ESTADO_ORDEN_COLORS[o.estado]}>
                          {ESTADO_ORDEN_LABELS[o.estado]}
                        </Badge>
                        <Badge className={PRIORIDAD_COLORS[o.prioridad]} dot>
                          {PRIORIDAD_LABELS[o.prioridad]}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-400 mt-1.5">{o.tecnicoAsignado} · {formatRelative(o.createdAt)}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-gray-300 shrink-0 mt-1" />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
