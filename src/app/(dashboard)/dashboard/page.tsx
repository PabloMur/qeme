"use client";

import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import {
  Activity, Wrench, ClipboardList, AlertTriangle,
  CheckCircle2, Clock, TrendingUp, Zap,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  ESTADO_ORDEN_COLORS, ESTADO_ORDEN_LABELS,
  PRIORIDAD_COLORS, PRIORIDAD_LABELS, formatRelative,
} from "@/lib/utils";
import type { DashboardData } from "@/types";

function KPICard({
  label,
  value,
  icon: Icon,
  sub,
  color = "text-gray-900",
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  sub?: string;
  color?: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-4 py-5">
        <div>
          <p className="text-xs text-gray-500 font-medium">{label}</p>
          <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
        </div>
        <div className="p-2 rounded-lg bg-gray-100 shrink-0">
          <Icon className="h-5 w-5 text-gray-600" />
        </div>
      </CardContent>
    </Card>
  );
}

const PIE_COLORS = ["#1e293b", "#e2e8f0"];

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((r) => { setData(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-7 w-48 bg-gray-200 animate-pulse rounded" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-24 bg-gray-200 animate-pulse rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { kpis, mantenimientosPorTipo, equiposConMasFallas, alertas, ordenesRecientes } = data;

  const barData = mantenimientosPorTipo.map((m) => ({
    name: m.tipo === "preventivo" ? "Preventivo" : "Correctivo",
    Cantidad: m.cantidad,
  }));

  const pieData = [
    { name: "Activos", value: kpis.equiposActivos },
    { name: "En mant.", value: kpis.equiposEnMantenimiento + kpis.equiposFueraDeServicio },
  ];

  return (
    <div className="space-y-6 max-w-7xl">
      <PageHeader
        title="Dashboard"
        description="Resumen operativo en tiempo real"
      />

      {/* KPI Row 1 — Equipos */}
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Equipos</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <KPICard label="Total equipos" value={kpis.totalEquipos} icon={Wrench} />
          <KPICard label="Activos" value={kpis.equiposActivos} icon={Activity} color="text-green-600" />
          <KPICard label="En mantenimiento" value={kpis.equiposEnMantenimiento} icon={Clock} color="text-amber-600" />
          <KPICard label="Fuera de servicio" value={kpis.equiposFueraDeServicio} icon={AlertTriangle} color="text-red-600" />
        </div>
      </div>

      {/* KPI Row 2 — Órdenes */}
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Órdenes de trabajo</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <KPICard label="Pendientes" value={kpis.ordenesPendientes} icon={ClipboardList} color="text-gray-700" />
          <KPICard label="En proceso" value={kpis.ordenesEnProceso} icon={Zap} color="text-blue-600" />
          <KPICard label="Finalizadas" value={kpis.ordenesFinalizadas} icon={CheckCircle2} color="text-green-600" />
          <KPICard
            label="T. promedio resolución"
            value={`${kpis.tiempoPromedioResolucionHs}h`}
            icon={TrendingUp}
            sub="desde apertura a cierre"
          />
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Bar chart — mantenimientos por tipo */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Mantenimientos por tipo</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData} barSize={36}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e5e7eb" }}
                  cursor={{ fill: "#f9fafb" }}
                />
                <Bar dataKey="Cantidad" fill="#1e293b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Pie — estado equipos */}
        <Card>
          <CardHeader>
            <CardTitle>Estado de equipos</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  dataKey="value"
                  paddingAngle={3}
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index]} />
                  ))}
                </Pie>
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => <span className="text-xs text-gray-600">{value}</span>}
                />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Equipos con más fallas */}
        <Card>
          <CardHeader>
            <CardTitle>Equipos con más fallas (correctivos)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {equiposConMasFallas.length === 0 ? (
              <p className="text-sm text-gray-400">Sin datos aún.</p>
            ) : (
              equiposConMasFallas.map((e, i) => (
                <div key={e.equipoId} className="flex items-center gap-3">
                  <span className="text-xs font-mono text-gray-400 w-4">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{e.equipoNombre}</p>
                    <div className="mt-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gray-900 rounded-full"
                        style={{
                          width: `${(e.cantidadFallas / (equiposConMasFallas[0]?.cantidadFallas || 1)) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-gray-700 shrink-0">
                    {e.cantidadFallas} OT
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Alertas */}
        <Card>
          <CardHeader>
            <CardTitle>Alertas activas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {alertas.length === 0 ? (
              <div className="flex items-center gap-2 text-sm text-green-600">
                <CheckCircle2 className="h-4 w-4" />
                Sin alertas activas
              </div>
            ) : (
              alertas.map((a) => (
                <div key={`${a.equipoId}-${a.tipo}`} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                  <AlertTriangle className={`h-4 w-4 mt-0.5 shrink-0 ${a.prioridad === "alta" ? "text-red-500" : "text-amber-500"}`} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{a.equipoNombre}</p>
                    <p className="text-xs text-gray-500">{a.mensaje}</p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Órdenes recientes */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Órdenes recientes</CardTitle>
            <a href="/ordenes" className="text-xs text-gray-500 hover:text-gray-900 transition-colors">
              Ver todas →
            </a>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Equipo</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Descripción</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Técnico</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Prioridad</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Apertura</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {ordenesRecientes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-gray-400">
                    No hay órdenes registradas
                  </td>
                </tr>
              ) : (
                ordenesRecientes.map((o) => (
                  <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3 font-medium text-gray-900">
                      {o.equipoNombre}
                      {o.equipoTag && (
                        <span className="ml-1.5 text-xs text-gray-400 font-mono">{o.equipoTag}</span>
                      )}
                    </td>
                    <td className="px-6 py-3 text-gray-600 max-w-[200px] truncate">{o.descripcion}</td>
                    <td className="px-6 py-3 text-gray-600">{o.tecnicoAsignado}</td>
                    <td className="px-6 py-3">
                      <Badge className={PRIORIDAD_COLORS[o.prioridad]} dot>
                        {PRIORIDAD_LABELS[o.prioridad]}
                      </Badge>
                    </td>
                    <td className="px-6 py-3">
                      <Badge className={ESTADO_ORDEN_COLORS[o.estado]}>
                        {ESTADO_ORDEN_LABELS[o.estado]}
                      </Badge>
                    </td>
                    <td className="px-6 py-3 text-gray-400 text-xs">{formatRelative(o.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
