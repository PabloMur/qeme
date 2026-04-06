import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { DiagnosticoInput } from "@/types/diagnostico";

const DiagnosticoSchema = z.object({
  diagnostico_probable: z
    .string()
    .describe("Explicación clara y breve del diagnóstico más probable"),
  posibles_causas: z
    .array(z.string())
    .describe("Lista de posibles causas de la falla"),
  nivel_criticidad: z
    .enum(["bajo", "medio", "alto"])
    .describe("Nivel de criticidad de la falla"),
  acciones_recomendadas: z
    .array(z.string())
    .describe("Acciones concretas y accionables para resolver la falla"),
  requiere_parada_inmediata: z
    .boolean()
    .describe("Si el equipo debe detenerse de inmediato por seguridad"),
});

const SYSTEM_PROMPT = `Actuá como un ingeniero senior en mantenimiento industrial con experiencia en equipos del sector energético (bombas, compresores, generadores, sistemas hidráulicos y eléctricos).

Tu tarea es analizar descripciones de fallas reportadas por técnicos y devolver un diagnóstico claro, estructurado y accionable.

## Reglas importantes
- Usar lenguaje técnico pero claro
- No inventar datos específicos (ej: presión exacta si no fue dada)
- Priorizar seguridad operativa
- Si hay riesgo, marcar criticidad alta
- Ser concreto (evitar explicaciones largas)
- Pensar como alguien que está en campo, no en oficina
- Siempre incluir al menos 2 causas posibles y 2 acciones recomendadas
- Si la falla involucra ruidos metálicos, vibraciones anormales, pérdida súbita de presión/temperatura, humo o chispas → requiere_parada_inmediata debe ser true`;

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body: DiagnosticoInput = await req.json();

  if (!body.tipoEquipo || !body.descripcion) {
    return NextResponse.json(
      { error: "tipoEquipo y descripcion son requeridos" },
      { status: 400 }
    );
  }

  const userContent = [
    `**Tipo de equipo:** ${body.tipoEquipo}`,
    `**Descripción de la falla:** ${body.descripcion}`,
    body.contexto ? `**Contexto adicional:** ${body.contexto}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const response = await client.messages.parse({
      model: "claude-opus-4-6",
      max_tokens: 2048,
      thinking: { type: "adaptive" },
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userContent }],
      output_config: {
        format: zodOutputFormat(DiagnosticoSchema),
      },
    });

    if (!response.parsed_output) {
      throw new Error("No se pudo parsear la respuesta del modelo");
    }

    return NextResponse.json({ data: response.parsed_output });
  } catch (error) {
    if (error instanceof Anthropic.BadRequestError) {
      return NextResponse.json(
        { error: "Solicitud inválida al modelo de IA" },
        { status: 400 }
      );
    }
    if (error instanceof Anthropic.RateLimitError) {
      return NextResponse.json(
        { error: "Límite de uso de IA alcanzado. Intentá en unos minutos." },
        { status: 429 }
      );
    }
    if (error instanceof Anthropic.AuthenticationError) {
      return NextResponse.json(
        { error: "API key de IA no configurada correctamente" },
        { status: 500 }
      );
    }
    console.error("Diagnostico error:", error);
    return NextResponse.json(
      { error: "Error interno al procesar el diagnóstico" },
      { status: 500 }
    );
  }
}
