"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import type { EquipoCreateInput, EstadoEquipo, TipoEquipo } from "@/types";

const TIPO_OPTIONS = [
  { value: "bomba", label: "Bomba" },
  { value: "compresor", label: "Compresor" },
  { value: "valvula", label: "Válvula" },
  { value: "turbina", label: "Turbina" },
  { value: "generador", label: "Generador" },
  { value: "intercambiador", label: "Intercambiador de calor" },
  { value: "separador", label: "Separador" },
  { value: "otro", label: "Otro" },
];

const ESTADO_OPTIONS = [
  { value: "activo", label: "Activo" },
  { value: "en_mantenimiento", label: "En mantenimiento" },
  { value: "fuera_de_servicio", label: "Fuera de servicio" },
];

export default function NuevoEquipoPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof EquipoCreateInput, string>>>({});

  const [form, setForm] = useState<EquipoCreateInput>({
    nombre: "",
    tipo: "bomba",
    ubicacion: "",
    estado: "activo",
    fechaInstalacion: new Date().toISOString().split("T")[0],
    descripcion: "",
    tag: "",
  });

  function set<K extends keyof EquipoCreateInput>(key: K, value: EquipoCreateInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate(): boolean {
    const newErrors: typeof errors = {};
    if (!form.nombre.trim()) newErrors.nombre = "El nombre es requerido";
    if (!form.ubicacion.trim()) newErrors.ubicacion = "La ubicación es requerida";
    if (!form.fechaInstalacion) newErrors.fechaInstalacion = "La fecha es requerida";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/equipos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error("Error al crear el equipo");
      const { data } = await res.json();
      router.push(`/equipos/${data.id}`);
    } catch {
      setErrors({ nombre: "Error al guardar. Intentá de nuevo." });
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <Link href="/equipos">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader title="Nuevo equipo" description="Registrá un equipo industrial" />
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Datos del equipo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="nombre"
                label="Nombre *"
                placeholder="Ej: Bomba centrífuga BC-01"
                value={form.nombre}
                onChange={(e) => set("nombre", e.target.value)}
                error={errors.nombre}
              />
              <Input
                id="tag"
                label="Tag / Código"
                placeholder="Ej: BC-101"
                value={form.tag}
                onChange={(e) => set("tag", e.target.value)}
                hint="Código de planta o SAP"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                id="tipo"
                label="Tipo *"
                value={form.tipo}
                onChange={(e) => set("tipo", e.target.value as TipoEquipo)}
                options={TIPO_OPTIONS}
              />
              <Select
                id="estado"
                label="Estado *"
                value={form.estado}
                onChange={(e) => set("estado", e.target.value as EstadoEquipo)}
                options={ESTADO_OPTIONS}
              />
            </div>

            <Input
              id="ubicacion"
              label="Ubicación *"
              placeholder="Ej: Planta Norte — Área Bombas"
              value={form.ubicacion}
              onChange={(e) => set("ubicacion", e.target.value)}
              error={errors.ubicacion}
            />

            <Input
              id="fechaInstalacion"
              label="Fecha de instalación *"
              type="date"
              value={form.fechaInstalacion}
              onChange={(e) => set("fechaInstalacion", e.target.value)}
              error={errors.fechaInstalacion}
            />

            <Textarea
              id="descripcion"
              label="Descripción"
              placeholder="Especificaciones técnicas, notas adicionales..."
              rows={3}
              value={form.descripcion}
              onChange={(e) => set("descripcion", e.target.value)}
            />
          </CardContent>
        </Card>

        <div className="flex gap-3 mt-4">
          <Link href="/equipos" className="flex-1 sm:flex-none">
            <Button type="button" variant="outline" className="w-full sm:w-auto">
              Cancelar
            </Button>
          </Link>
          <Button type="submit" variant="primary" loading={loading} className="flex-1 sm:flex-none">
            Guardar equipo
          </Button>
        </div>
      </form>
    </div>
  );
}
