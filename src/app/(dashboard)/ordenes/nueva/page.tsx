"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { DiagnosticoWidget } from "@/components/diagnostico/DiagnosticoWidget";
import type { Equipo, OrdenCreateInput, TipoOrden, PrioridadOrden } from "@/types";
import type { DiagnosticoResult } from "@/types/diagnostico";

export default function NuevaOrdenPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedEquipoId = searchParams.get("equipoId") ?? "";

  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof OrdenCreateInput, string>>>({});

  const [form, setForm] = useState<OrdenCreateInput>({
    tipo: "preventivo",
    equipoId: preselectedEquipoId,
    descripcion: "",
    prioridad: "media",
    tecnicoAsignado: "",
  });

  useEffect(() => {
    fetch("/api/equipos")
      .then((r) => r.json())
      .then((r) => setEquipos(r.data ?? []));
  }, []);

  function set<K extends keyof OrdenCreateInput>(key: K, value: OrdenCreateInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate(): boolean {
    const e: typeof errors = {};
    if (!form.equipoId) e.equipoId = "Seleccioná un equipo";
    if (!form.descripcion.trim()) e.descripcion = "La descripción es requerida";
    if (!form.tecnicoAsignado.trim()) e.tecnicoAsignado = "El técnico es requerido";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/ordenes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      const { data } = await res.json();
      router.push(`/ordenes/${data.id}`);
    } catch {
      setErrors({ descripcion: "Error al crear la orden. Intentá de nuevo." });
      setLoading(false);
    }
  }

  const equipoOptions = equipos.map((e) => ({
    value: e.id,
    label: e.tag ? `${e.nombre} (${e.tag})` : e.nombre,
  }));

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <Link href="/ordenes">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader title="Nueva orden de trabajo" description="Creá una OT preventiva o correctiva" />
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Datos de la orden</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Tipo */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Tipo *</p>
              <div className="grid grid-cols-2 gap-3">
                {(["preventivo", "correctivo"] as TipoOrden[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => set("tipo", t)}
                    className={`p-4 rounded-xl border-2 text-sm font-medium transition-all text-left ${
                      form.tipo === t
                        ? "border-gray-900 bg-gray-900 text-white"
                        : "border-gray-200 text-gray-700 hover:border-gray-400"
                    }`}
                  >
                    <p className="font-semibold capitalize">{t}</p>
                    <p className={`text-xs mt-0.5 ${form.tipo === t ? "text-gray-300" : "text-gray-400"}`}>
                      {t === "preventivo"
                        ? "Mantenimiento planificado y periódico"
                        : "Reparación por falla o incidente"}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <Select
              id="equipoId"
              label="Equipo *"
              value={form.equipoId}
              onChange={(e) => set("equipoId", e.target.value)}
              options={equipoOptions}
              placeholder="Seleccioná un equipo"
              error={errors.equipoId}
            />

            <Textarea
              id="descripcion"
              label="Descripción *"
              placeholder="Describí el trabajo a realizar o la falla detectada..."
              rows={3}
              value={form.descripcion}
              onChange={(e) => set("descripcion", e.target.value)}
              error={errors.descripcion}
            />

            {/* IA Diagnóstico — solo para órdenes correctivas */}
            {form.tipo === "correctivo" && (
              <DiagnosticoWidget
                compact
                tipoEquipoPreset={
                  form.equipoId
                    ? equipos.find((e) => e.id === form.equipoId)?.nombre
                    : undefined
                }
                descripcionPreset={form.descripcion}
                onDiagnostico={(result: DiagnosticoResult) => {
                  // Auto-sugerir prioridad según criticidad
                  const prioridadMap: Record<string, PrioridadOrden> = {
                    bajo: "baja",
                    medio: "media",
                    alto: result.requiere_parada_inmediata ? "critica" : "alta",
                  };
                  set("prioridad", prioridadMap[result.nivel_criticidad] ?? "media");
                }}
              />
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Prioridad *</p>
                <div className="grid grid-cols-2 gap-2">
                  {(["baja", "media", "alta", "critica"] as PrioridadOrden[]).map((p) => {
                    const colors: Record<PrioridadOrden, string> = {
                      baja: "border-gray-200 hover:border-gray-400",
                      media: "border-blue-200 hover:border-blue-400",
                      alta: "border-orange-200 hover:border-orange-400",
                      critica: "border-red-200 hover:border-red-400",
                    };
                    const activeColors: Record<PrioridadOrden, string> = {
                      baja: "border-gray-700 bg-gray-700 text-white",
                      media: "border-blue-700 bg-blue-700 text-white",
                      alta: "border-orange-600 bg-orange-600 text-white",
                      critica: "border-red-600 bg-red-600 text-white",
                    };
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => set("prioridad", p)}
                        className={`py-2 px-3 rounded-lg border-2 text-xs font-semibold capitalize transition-all ${
                          form.prioridad === p ? activeColors[p] : `text-gray-600 ${colors[p]}`
                        }`}
                      >
                        {p === "critica" ? "Crítica" : p.charAt(0).toUpperCase() + p.slice(1)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Input
                id="tecnico"
                label="Técnico asignado *"
                placeholder="Nombre del técnico"
                value={form.tecnicoAsignado}
                onChange={(e) => set("tecnicoAsignado", e.target.value)}
                error={errors.tecnicoAsignado}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3 mt-4">
          <Link href="/ordenes">
            <Button type="button" variant="outline">
              Cancelar
            </Button>
          </Link>
          <Button type="submit" variant="primary" loading={loading} className="flex-1 sm:flex-none">
            Crear orden
          </Button>
        </div>
      </form>
    </div>
  );
}
