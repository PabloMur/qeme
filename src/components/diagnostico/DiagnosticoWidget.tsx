"use client";

import { useState } from "react";
import {
  Brain,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  AlertOctagon,
  Zap,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import type { DiagnosticoResult, DiagnosticoInput } from "@/types/diagnostico";

// ─── Tipos de equipo para el widget (puede venir del form padre) ──────────
const TIPO_EQUIPO_OPTIONS = [
  { value: "Bomba centrífuga", label: "Bomba centrífuga" },
  { value: "Compresor", label: "Compresor" },
  { value: "Generador", label: "Generador" },
  { value: "Válvula de control", label: "Válvula de control" },
  { value: "Turbina", label: "Turbina" },
  { value: "Intercambiador de calor", label: "Intercambiador de calor" },
  { value: "Separador", label: "Separador" },
  { value: "Sistema hidráulico", label: "Sistema hidráulico" },
  { value: "Sistema eléctrico", label: "Sistema eléctrico" },
  { value: "Motor eléctrico", label: "Motor eléctrico" },
  { value: "Otro", label: "Otro" },
];

// ─── Criticidad ───────────────────────────────────────────────────────────

const CRITICIDAD_CONFIG = {
  bajo: {
    label: "Baja criticidad",
    color: "text-green-700",
    bg: "bg-green-50 border-green-200",
    icon: CheckCircle2,
  },
  medio: {
    label: "Criticidad media",
    color: "text-amber-700",
    bg: "bg-amber-50 border-amber-200",
    icon: AlertTriangle,
  },
  alto: {
    label: "Alta criticidad",
    color: "text-red-700",
    bg: "bg-red-50 border-red-200",
    icon: AlertOctagon,
  },
};

// ─── Props ────────────────────────────────────────────────────────────────

interface DiagnosticoWidgetProps {
  /** Si se pasa, el campo de tipo de equipo se oculta y usa este valor */
  tipoEquipoPreset?: string;
  /** Si se pasa, pre-rellena la descripción */
  descripcionPreset?: string;
  /** Callback cuando se obtiene un diagnóstico */
  onDiagnostico?: (result: DiagnosticoResult) => void;
  /** Modo compacto para embeber en formularios */
  compact?: boolean;
}

// ─── Resultado ────────────────────────────────────────────────────────────

function DiagnosticoResultado({ result }: { result: DiagnosticoResult }) {
  const [expanded, setExpanded] = useState(true);
  const cfg = CRITICIDAD_CONFIG[result.nivel_criticidad];
  const Icon = cfg.icon;

  return (
    <div className="rounded-xl border border-gray-200 overflow-hidden bg-white">
      {/* Header */}
      <div
        className={cn("px-4 py-3 border-b flex items-center gap-3", cfg.bg)}
      >
        <Icon className={cn("h-5 w-5 shrink-0", cfg.color)} />
        <div className="flex-1 min-w-0">
          <p className={cn("text-sm font-semibold", cfg.color)}>{cfg.label}</p>
          {result.requiere_parada_inmediata && (
            <div className="flex items-center gap-1 mt-0.5">
              <AlertOctagon className="h-3 w-3 text-red-600" />
              <p className="text-xs font-bold text-red-600 uppercase tracking-wide">
                Parada inmediata requerida
              </p>
            </div>
          )}
        </div>
        <button
          onClick={() => setExpanded((v) => !v)}
          className="p-1 rounded-md hover:bg-black/5 transition-colors shrink-0"
        >
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-gray-500" />
          ) : (
            <ChevronDown className="h-4 w-4 text-gray-500" />
          )}
        </button>
      </div>

      {expanded && (
        <div className="divide-y divide-gray-100">
          {/* Diagnóstico probable */}
          <div className="px-4 py-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
              Diagnóstico probable
            </p>
            <p className="text-sm text-gray-900 leading-relaxed">
              {result.diagnostico_probable}
            </p>
          </div>

          {/* Causas */}
          <div className="px-4 py-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Posibles causas
            </p>
            <ul className="space-y-1.5">
              {result.posibles_causas.map((causa, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-gray-400 shrink-0" />
                  {causa}
                </li>
              ))}
            </ul>
          </div>

          {/* Acciones */}
          <div className="px-4 py-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Acciones recomendadas
            </p>
            <ol className="space-y-2">
              {result.acciones_recomendadas.map((accion, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-900 text-[10px] font-bold text-white mt-0.5">
                    {i + 1}
                  </span>
                  {accion}
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Widget principal ─────────────────────────────────────────────────────

export function DiagnosticoWidget({
  tipoEquipoPreset,
  descripcionPreset = "",
  onDiagnostico,
  compact = false,
}: DiagnosticoWidgetProps) {
  const [open, setOpen] = useState(false);
  const [tipoEquipo, setTipoEquipo] = useState(tipoEquipoPreset ?? "Bomba centrífuga");
  const [descripcion, setDescripcion] = useState(descripcionPreset);
  const [contexto, setContexto] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<DiagnosticoResult | null>(null);

  async function handleAnalizar() {
    if (!descripcion.trim()) {
      setError("Ingresá la descripción de la falla.");
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);

    const payload: DiagnosticoInput = {
      tipoEquipo,
      descripcion,
      contexto: contexto.trim() || undefined,
    };

    try {
      const res = await fetch("/api/diagnostico", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Error al obtener diagnóstico");
      }

      const { data } = await res.json();
      setResult(data);
      onDiagnostico?.(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }

  // ── Modo compacto: trigger button + inline panel ──
  if (compact) {
    return (
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 text-xs font-medium text-gray-500 hover:text-gray-900 transition-colors group"
        >
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-gray-900 group-hover:bg-gray-700 transition-colors">
            <Brain className="h-3.5 w-3.5 text-white" />
          </div>
          Diagnóstico asistido por IA
          {open ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>

        {open && (
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4 text-gray-500" />
                <p className="text-xs font-semibold text-gray-700">
                  Asistente de diagnóstico
                </p>
              </div>
              <span className="text-[10px] text-gray-400 bg-gray-200 px-2 py-0.5 rounded-full font-medium">
                Claude Opus 4.6
              </span>
            </div>

            {!tipoEquipoPreset && (
              <Select
                id="diag-tipo"
                label="Tipo de equipo"
                value={tipoEquipo}
                onChange={(e) => setTipoEquipo(e.target.value)}
                options={TIPO_EQUIPO_OPTIONS}
                className="bg-white"
              />
            )}

            <Textarea
              label="Descripción de la falla"
              placeholder="Ej: 'Pierde presión y hace ruido metálico intermitente'"
              rows={3}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="bg-white"
            />

            <Textarea
              label="Contexto adicional (opcional)"
              placeholder="Ruidos, vibraciones, temperatura, presión, condiciones de operación..."
              rows={2}
              value={contexto}
              onChange={(e) => setContexto(e.target.value)}
              className="bg-white"
            />

            {error && (
              <p className="text-xs text-red-600 flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                {error}
              </p>
            )}

            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleAnalizar}
              loading={loading}
              disabled={!descripcion.trim()}
              className="w-full"
            >
              {!loading && <Zap className="h-3.5 w-3.5" />}
              {loading ? "Analizando falla..." : "Analizar con IA"}
            </Button>

            {loading && (
              <div className="flex items-center gap-2 py-2">
                <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                <p className="text-xs text-gray-500">
                  Consultando base de conocimiento industrial...
                </p>
              </div>
            )}

            {result && <DiagnosticoResultado result={result} />}
          </div>
        )}
      </div>
    );
  }

  // ── Modo full: card standalone ──
  return (
    <div className="space-y-4">
      {/* Input form */}
      <div className="space-y-4">
        {!tipoEquipoPreset && (
          <Select
            id="diag-tipo"
            label="Tipo de equipo *"
            value={tipoEquipo}
            onChange={(e) => setTipoEquipo(e.target.value)}
            options={TIPO_EQUIPO_OPTIONS}
          />
        )}

        <Textarea
          label="Descripción de la falla *"
          placeholder="Describí la falla con el mayor detalle posible. Ej: 'Bomba centrífuga pierde presión y hace ruido metálico intermitente desde esta mañana'"
          rows={4}
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          error={error && !descripcion.trim() ? error : undefined}
        />

        <Textarea
          label="Contexto adicional (opcional)"
          placeholder="Ruidos, vibraciones, pérdida de presión/temperatura, condiciones ambientales, historial reciente..."
          rows={3}
          value={contexto}
          onChange={(e) => setContexto(e.target.value)}
        />

        {error && descripcion.trim() && (
          <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2.5">
            <AlertTriangle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <Button
          type="button"
          variant="primary"
          size="lg"
          onClick={handleAnalizar}
          loading={loading}
          disabled={!descripcion.trim()}
          className="w-full"
        >
          {!loading && <Brain className="h-5 w-5" />}
          {loading ? "Analizando falla..." : "Analizar con IA"}
        </Button>

        {loading && (
          <div className="flex items-center justify-center gap-3 py-4 text-gray-500">
            <Loader2 className="h-5 w-5 animate-spin" />
            <p className="text-sm">
              Consultando base de conocimiento industrial...
            </p>
          </div>
        )}
      </div>

      {/* Result */}
      {result && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Resultado del análisis
            </p>
            <button
              type="button"
              onClick={() => setResult(null)}
              className="text-xs text-gray-400 hover:text-gray-700 flex items-center gap-1 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
              Limpiar
            </button>
          </div>
          <DiagnosticoResultado result={result} />
        </div>
      )}
    </div>
  );
}
