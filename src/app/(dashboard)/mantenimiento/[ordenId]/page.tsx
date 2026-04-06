"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Textarea } from "@/components/ui/Textarea";
import { Badge } from "@/components/ui/Badge";
import {
  ESTADO_ORDEN_COLORS, ESTADO_ORDEN_LABELS,
  PRIORIDAD_COLORS, PRIORIDAD_LABELS,
  DEFAULT_CHECKLIST,
} from "@/lib/utils";
import type { Orden, ChecklistItem, MantenimientoCreateInput } from "@/types";
import { useSession } from "next-auth/react";

export default function MantenimientoPage() {
  const { ordenId } = useParams<{ ordenId: string }>();
  const router = useRouter();
  const { data: session } = useSession();

  const [orden, setOrden] = useState<Orden | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [notas, setNotas] = useState("");
  const [checklist, setChecklist] = useState<ChecklistItem[]>(DEFAULT_CHECKLIST);
  const [fecha, setFecha] = useState(new Date().toISOString().split("T")[0]);

  useEffect(() => {
    fetch(`/api/ordenes/${ordenId}`)
      .then((r) => r.json())
      .then((r) => { setOrden(r.data); setLoading(false); });
  }, [ordenId]);

  function toggleCheck(id: string) {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completado: !item.completado } : item
      )
    );
  }

  const completados = checklist.filter((c) => c.completado).length;
  const progreso = Math.round((completados / checklist.length) * 100);

  async function handleSubmit() {
    if (!orden) return;
    setSaving(true);

    const payload: MantenimientoCreateInput = {
      ordenId,
      equipoId: orden.equipoId,
      notas,
      checklist,
      fecha,
      tecnico: session?.user?.name ?? "Desconocido",
    };

    try {
      const res = await fetch("/api/mantenimientos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error();
      setSaved(true);
      setTimeout(() => router.push(`/ordenes/${ordenId}`), 1500);
    } catch {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-lg mx-auto space-y-4">
        <div className="h-7 w-48 bg-gray-200 animate-pulse rounded" />
        <div className="h-64 bg-gray-200 animate-pulse rounded-xl" />
      </div>
    );
  }

  if (!orden) return <p className="text-sm text-gray-500">Orden no encontrada.</p>;

  if (saved) {
    return (
      <div className="max-w-lg mx-auto pt-16 flex flex-col items-center gap-4 text-center">
        <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle2 className="h-8 w-8 text-green-600" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Mantenimiento registrado</h2>
          <p className="text-sm text-gray-500 mt-1">La orden fue marcada como finalizada.</p>
        </div>
        <Link href={`/ordenes/${ordenId}`}>
          <Button variant="primary">Ver orden</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Link href={`/ordenes/${ordenId}`}>
          <Button variant="ghost" size="sm" className="mt-0.5">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Registrar mantenimiento</h1>
          <p className="text-sm text-gray-500">Modo técnico · {orden.equipoNombre}</p>
        </div>
      </div>

      {/* Orden summary */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <div className="h-9 w-9 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
              <ClipboardList className="h-5 w-5 text-gray-500" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{orden.descripcion}</p>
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
        </CardContent>
      </Card>

      {/* Fecha */}
      <Card>
        <CardHeader>
          <CardTitle>Fecha del mantenimiento</CardTitle>
        </CardHeader>
        <CardContent>
          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
        </CardContent>
      </Card>

      {/* Checklist */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Checklist de inspección</CardTitle>
            <span className="text-xs text-gray-500">{completados}/{checklist.length}</span>
          </div>
          {/* Progress bar */}
          <div className="mt-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gray-900 rounded-full transition-all duration-300"
              style={{ width: `${progreso}%` }}
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-1 pt-2">
          {checklist.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleCheck(item.id)}
              className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 active:bg-gray-100 transition-colors text-left"
            >
              <div
                className={`h-5 w-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
                  item.completado
                    ? "bg-gray-900 border-gray-900"
                    : "border-gray-300"
                }`}
              >
                {item.completado && (
                  <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 12 12">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
              <span
                className={`text-sm transition-colors ${
                  item.completado ? "text-gray-500 line-through" : "text-gray-900"
                }`}
              >
                {item.label}
              </span>
            </button>
          ))}
        </CardContent>
      </Card>

      {/* Notas */}
      <Card>
        <CardHeader>
          <CardTitle>Notas del técnico</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Describí el trabajo realizado, hallazgos, repuestos utilizados, observaciones..."
            rows={4}
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="pb-6">
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          onClick={handleSubmit}
          loading={saving}
          disabled={completados === 0 && notas.trim() === ""}
        >
          <CheckCircle2 className="h-5 w-5" />
          Finalizar y cerrar orden
        </Button>
        <p className="text-xs text-gray-400 text-center mt-2">
          Al guardar, la orden será marcada como finalizada.
        </p>
      </div>
    </div>
  );
}
