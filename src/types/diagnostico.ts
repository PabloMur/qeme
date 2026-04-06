export type NivelCriticidad = "bajo" | "medio" | "alto";

export interface DiagnosticoResult {
  diagnostico_probable: string;
  posibles_causas: string[];
  nivel_criticidad: NivelCriticidad;
  acciones_recomendadas: string[];
  requiere_parada_inmediata: boolean;
}

export interface DiagnosticoInput {
  tipoEquipo: string;
  descripcion: string;
  contexto?: string;
}
