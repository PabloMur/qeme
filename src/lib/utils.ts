import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import type {
  EstadoEquipo,
  EstadoOrden,
  PrioridadOrden,
  TipoOrden,
  TipoEquipo,
} from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string): string {
  return format(new Date(dateStr), "dd/MM/yyyy", { locale: es });
}

export function formatDateTime(dateStr: string): string {
  return format(new Date(dateStr), "dd/MM/yyyy HH:mm", { locale: es });
}

export function formatRelative(dateStr: string): string {
  return formatDistanceToNow(new Date(dateStr), { addSuffix: true, locale: es });
}

// ─── Labels y colores por dominio ──────────────────────────────────────────

export const ESTADO_EQUIPO_LABELS: Record<EstadoEquipo, string> = {
  activo: "Activo",
  en_mantenimiento: "En mantenimiento",
  fuera_de_servicio: "Fuera de servicio",
};

export const ESTADO_EQUIPO_COLORS: Record<EstadoEquipo, string> = {
  activo: "bg-green-100 text-green-800 border-green-200",
  en_mantenimiento: "bg-amber-100 text-amber-800 border-amber-200",
  fuera_de_servicio: "bg-red-100 text-red-800 border-red-200",
};

export const ESTADO_ORDEN_LABELS: Record<EstadoOrden, string> = {
  pendiente: "Pendiente",
  en_proceso: "En proceso",
  finalizado: "Finalizado",
};

export const ESTADO_ORDEN_COLORS: Record<EstadoOrden, string> = {
  pendiente: "bg-gray-100 text-gray-700 border-gray-200",
  en_proceso: "bg-blue-100 text-blue-800 border-blue-200",
  finalizado: "bg-green-100 text-green-800 border-green-200",
};

export const PRIORIDAD_LABELS: Record<PrioridadOrden, string> = {
  baja: "Baja",
  media: "Media",
  alta: "Alta",
  critica: "Crítica",
};

export const PRIORIDAD_COLORS: Record<PrioridadOrden, string> = {
  baja: "bg-gray-100 text-gray-600 border-gray-200",
  media: "bg-blue-100 text-blue-700 border-blue-200",
  alta: "bg-orange-100 text-orange-700 border-orange-200",
  critica: "bg-red-100 text-red-700 border-red-200",
};

export const TIPO_ORDEN_LABELS: Record<TipoOrden, string> = {
  preventivo: "Preventivo",
  correctivo: "Correctivo",
};

export const TIPO_EQUIPO_LABELS: Record<TipoEquipo, string> = {
  bomba: "Bomba",
  compresor: "Compresor",
  valvula: "Válvula",
  turbina: "Turbina",
  generador: "Generador",
  intercambiador: "Intercambiador",
  separador: "Separador",
  otro: "Otro",
};

export const DEFAULT_CHECKLIST = [
  { id: "1", label: "Verificar presión de operación", completado: false },
  { id: "2", label: "Inspección visual de sellos y empaquetaduras", completado: false },
  { id: "3", label: "Verificar nivel de lubricante", completado: false },
  { id: "4", label: "Revisar temperatura de operación", completado: false },
  { id: "5", label: "Controlar vibraciones", completado: false },
  { id: "6", label: "Limpiar filtros", completado: false },
  { id: "7", label: "Verificar instrumentación / señales", completado: false },
];
