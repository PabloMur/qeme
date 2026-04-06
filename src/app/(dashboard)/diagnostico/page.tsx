"use client";

import { Brain, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { DiagnosticoWidget } from "@/components/diagnostico/DiagnosticoWidget";

export default function DiagnosticoPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        title="Diagnóstico asistido por IA"
        description="Analizá fallas de equipos con inteligencia artificial industrial"
      />

      {/* Info banner */}
      <div className="flex items-start gap-3 rounded-xl bg-gray-900 text-white px-4 py-4">
        <div className="h-8 w-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
          <Brain className="h-4 w-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold mb-1">Motor: Claude Opus 4.6</p>
          <p className="text-xs text-gray-400 leading-relaxed">
            Sistema entrenado en ingeniería de mantenimiento industrial para sector
            energético. Analiza fallas en bombas, compresores, generadores, sistemas
            hidráulicos y eléctricos. Los diagnósticos son orientativos y deben ser
            validados por un ingeniero en campo.
          </p>
        </div>
        <span className="shrink-0 text-[10px] font-bold tracking-widest text-gray-500 bg-white/10 px-2 py-1 rounded-md">
          BETA
        </span>
      </div>

      {/* Widget */}
      <Card>
        <CardHeader>
          <CardTitle>Nueva consulta</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <DiagnosticoWidget />
        </CardContent>
      </Card>

      {/* Tips */}
      <Card>
        <CardHeader>
          <CardTitle>Consejos para mejores resultados</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2.5">
            {[
              "Describí la falla con el mayor detalle posible (cuándo empezó, con qué frecuencia ocurre)",
              "Mencioná ruidos específicos: metálico, silbido, golpeteo, vibración",
              "Incluí parámetros si los tenés: presión, temperatura, caudal, RPM",
              "Indicá si es una falla súbita o progresiva",
              "Agrega el historial reciente si hubo intervenciones previas",
            ].map((tip, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                <Zap className="h-4 w-4 text-gray-400 shrink-0 mt-0.5" />
                {tip}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
