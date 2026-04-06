"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Search, Wrench, MapPin, Calendar, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  ESTADO_EQUIPO_COLORS, ESTADO_EQUIPO_LABELS,
  TIPO_EQUIPO_LABELS, formatDate,
} from "@/lib/utils";
import type { Equipo, EstadoEquipo } from "@/types";

const ESTADO_FILTERS: { label: string; value: EstadoEquipo | "todos" }[] = [
  { label: "Todos", value: "todos" },
  { label: "Activos", value: "activo" },
  { label: "En mantenimiento", value: "en_mantenimiento" },
  { label: "Fuera de servicio", value: "fuera_de_servicio" },
];

export default function EquiposPage() {
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [estadoFilter, setEstadoFilter] = useState<EstadoEquipo | "todos">("todos");

  useEffect(() => {
    fetch("/api/equipos")
      .then((r) => r.json())
      .then((r) => { setEquipos(r.data ?? []); setLoading(false); });
  }, []);

  const filtered = equipos.filter((e) => {
    const matchSearch =
      search === "" ||
      e.nombre.toLowerCase().includes(search.toLowerCase()) ||
      e.ubicacion.toLowerCase().includes(search.toLowerCase()) ||
      (e.tag?.toLowerCase().includes(search.toLowerCase()) ?? false);
    const matchEstado = estadoFilter === "todos" || e.estado === estadoFilter;
    return matchSearch && matchEstado;
  });

  return (
    <div className="space-y-6 max-w-7xl">
      <PageHeader
        title="Equipos"
        description={`${equipos.length} equipos registrados`}
        actions={
          <Link href="/equipos/nuevo">
            <Button variant="primary" size="md">
              <Plus className="h-4 w-4" />
              Nuevo equipo
            </Button>
          </Link>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, ubicación o tag..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {ESTADO_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setEstadoFilter(f.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                estadoFilter === f.value
                  ? "bg-gray-900 text-white border-gray-900"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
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
          {/* Desktop table */}
          <Card className="hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Equipo</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Tipo</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Ubicación</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Estado</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Instalación</th>
                    <th className="px-6 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-sm text-gray-400">
                        {search || estadoFilter !== "todos" ? "Sin resultados para este filtro." : "No hay equipos. Creá el primero."}
                      </td>
                    </tr>
                  ) : (
                    filtered.map((e) => (
                      <tr key={e.id} className="hover:bg-gray-50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                              <Wrench className="h-4 w-4 text-gray-500" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{e.nombre}</p>
                              {e.tag && <p className="text-xs text-gray-400 font-mono">{e.tag}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-600">{TIPO_EQUIPO_LABELS[e.tipo]}</td>
                        <td className="px-6 py-4 text-gray-600">{e.ubicacion}</td>
                        <td className="px-6 py-4">
                          <Badge className={ESTADO_EQUIPO_COLORS[e.estado]} dot>
                            {ESTADO_EQUIPO_LABELS[e.estado]}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-gray-500">{formatDate(e.fechaInstalacion)}</td>
                        <td className="px-6 py-4">
                          <Link href={`/equipos/${e.id}`}>
                            <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-gray-600 transition-colors" />
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {filtered.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">Sin equipos.</p>
            ) : (
              filtered.map((e) => (
                <Link key={e.id} href={`/equipos/${e.id}`}>
                  <Card className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold text-gray-900 truncate">{e.nombre}</p>
                          {e.tag && <span className="text-xs text-gray-400 font-mono shrink-0">{e.tag}</span>}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-2">
                          <MapPin className="h-3 w-3" />
                          {e.ubicacion}
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={ESTADO_EQUIPO_COLORS[e.estado]} dot>
                            {ESTADO_EQUIPO_LABELS[e.estado]}
                          </Badge>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-gray-300 shrink-0 mt-1" />
                    </div>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
