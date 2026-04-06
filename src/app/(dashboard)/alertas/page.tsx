"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, ChevronRight } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import type { DashboardData } from "@/types";

export default function AlertasPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((r) => { setData(r.data); setLoading(false); });
  }, []);

  const alertas = data?.alertas ?? [];

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Alertas"
        description="Equipos que requieren atención"
      />

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-gray-200 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : alertas.length === 0 ? (
        <Card>
          <CardContent className="py-12 flex flex-col items-center gap-3 text-center">
            <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">Sin alertas activas</p>
              <p className="text-xs text-gray-400 mt-0.5">Todos los equipos operan con normalidad.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>{alertas.length} alertas activas</CardTitle>
          </CardHeader>
          <div className="divide-y divide-gray-50">
            {alertas.map((a) => (
              <Link key={`${a.equipoId}-${a.tipo}`} href={`/equipos/${a.equipoId}`}>
                <div className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors group">
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                      a.prioridad === "alta" ? "bg-red-100" : "bg-amber-100"
                    }`}
                  >
                    <AlertTriangle
                      className={`h-5 w-5 ${a.prioridad === "alta" ? "text-red-500" : "text-amber-500"}`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{a.equipoNombre}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{a.mensaje}</p>
                  </div>
                  <Badge
                    className={
                      a.prioridad === "alta"
                        ? "bg-red-50 text-red-700 border-red-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    }
                  >
                    {a.prioridad === "alta" ? "Alta" : "Media"}
                  </Badge>
                  <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-gray-600 shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
