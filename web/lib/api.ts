export interface SolveSuccess {
  ok: true;
  expression: string;
  degree: number;
  coeffs: string[];
  roots: string[];
  steps: string[];
  warnings: string[];
}

export interface SolveFailure {
  ok: false;
  error?: string;
  degree?: number;
  coeffs?: string[];
  roots?: string[];
  steps?: string[];
  warnings?: string[];
}

export type SolveResponse = SolveSuccess | SolveFailure;

export async function solveExpression(expression: string): Promise<SolveResponse> {
  const response = await fetch("/api/solve", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ expression }),
  });

  const data = (await response.json()) as SolveResponse;

  if (!response.ok) {
    return {
      ok: false,
      ...data,
      error: data.error ?? `Server returned status ${response.status}`,
    } satisfies SolveFailure;
  }

  return data;
}
