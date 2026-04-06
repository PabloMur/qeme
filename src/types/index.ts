import { Timestamp } from "firebase/firestore";

// ─── Equipo ────────────────────────────────────────────────────────────────

export type EstadoEquipo =
  | "activo"
  | "en_mantenimiento"
  | "fuera_de_servicio";

export type TipoEquipo =
  | "bomba"
  | "compresor"
  | "valvula"
  | "turbina"
  | "generador"
  | "intercambiador"
  | "separador"
  | "otro";

export interface Equipo {
  id: string;
  nombre: string;
  tipo: TipoEquipo;
  ubicacion: string;
  estado: EstadoEquipo;
  fechaInstalacion: string; // ISO string
  descripcion?: string;
  tag?: string; // plant tag / código SAP
  createdAt: string;
  updatedAt: string;
}

export interface EquipoCreateInput {
  nombre: string;
  tipo: TipoEquipo;
  ubicacion: string;
  estado: EstadoEquipo;
  fechaInstalacion: string;
  descripcion?: string;
  tag?: string;
}

// ─── Orden de Trabajo ──────────────────────────────────────────────────────

export type TipoOrden = "preventivo" | "correctivo";

export type PrioridadOrden = "baja" | "media" | "alta" | "critica";

export type EstadoOrden = "pendiente" | "en_proceso" | "finalizado";

export interface Orden {
  id: string;
  tipo: TipoOrden;
  equipoId: string;
  equipoNombre: string; // denormalizado para queries
  equipoTag?: string;
  descripcion: string;
  prioridad: PrioridadOrden;
  tecnicoAsignado: string;
  estado: EstadoOrden;
  createdAt: string;
  updatedAt: string;
  fechaFinalizacion?: string;
  tiempoResolucionHs?: number; // calculado al cerrar
}

export interface OrdenCreateInput {
  tipo: TipoOrden;
  equipoId: string;
  descripcion: string;
  prioridad: PrioridadOrden;
  tecnicoAsignado: string;
}

// ─── Mantenimiento ─────────────────────────────────────────────────────────

export interface ChecklistItem {
  id: string;
  label: string;
  completado: boolean;
}

export interface Mantenimiento {
  id: string;
  ordenId: string;
  equipoId: string;
  notas: string;
  checklist: ChecklistItem[];
  fecha: string;
  tecnico: string;
  createdAt: string;
}

export interface MantenimientoCreateInput {
  ordenId: string;
  equipoId: string;
  notas: string;
  checklist: ChecklistItem[];
  fecha: string;
  tecnico: string;
}

// ─── Dashboard ─────────────────────────────────────────────────────────────

export interface DashboardKPIs {
  totalEquipos: number;
  equiposActivos: number;
  equiposEnMantenimiento: number;
  equiposFueraDeServicio: number;
  ordenesPendientes: number;
  ordenesEnProceso: number;
  ordenesFinalizadas: number;
  totalMantenimientos: number;
  tiempoPromedioResolucionHs: number;
}

export interface MantenimientosPorTipo {
  tipo: TipoOrden;
  cantidad: number;
}

export interface EquipoConFallas {
  equipoId: string;
  equipoNombre: string;
  cantidadFallas: number;
}

export interface AlertaEquipo {
  equipoId: string;
  equipoNombre: string;
  tipo: "mantenimiento_pendiente" | "sin_mantenimiento" | "fuera_de_servicio";
  mensaje: string;
  prioridad: "alta" | "media" | "baja";
}

export interface DashboardData {
  kpis: DashboardKPIs;
  mantenimientosPorTipo: MantenimientosPorTipo[];
  equiposConMasFallas: EquipoConFallas[];
  alertas: AlertaEquipo[];
  ordenesRecientes: Orden[];
}

// ─── API Response ──────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

// ─── Auth ──────────────────────────────────────────────────────────────────

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: "admin" | "tecnico" | "supervisor";
}
