import { NextRequest, NextResponse } from "next/server";
import { spawn } from "node:child_process";
import path from "node:path";

const SOLVER_PATH = path.join(process.cwd(), "python", "solver.py");
const PYTHON_TIMEOUT_MS = 5000;

type SpawnFunction = typeof spawn;

function getSpawn(): SpawnFunction {
  const override = (globalThis as { __casSolverSpawn__?: SpawnFunction }).__casSolverSpawn__;
  return override ?? spawn;
}

interface SolverSuccess {
  ok: true;
  expression: string;
  degree: number;
  coeffs: string[];
  roots: string[];
  steps: string[];
  warnings: string[];
}

interface SolverFailure {
  ok: false;
  error?: string;
  degree?: number;
  coeffs?: string[];
  roots?: string[];
  steps?: string[];
  warnings?: string[];
}

type SolverResponse = SolverSuccess | SolverFailure;

type RequestBody = {
  expression?: unknown;
};

function buildPythonPath(): string {
  const repoRoot = path.resolve(process.cwd(), "..");
  const existing = process.env.PYTHONPATH;
  if (!existing) {
    return repoRoot;
  }
  if (existing.split(path.delimiter).includes(repoRoot)) {
    return existing;
  }
  return `${repoRoot}${path.delimiter}${existing}`;
}

async function runSolver(expression: string): Promise<SolverResponse> {
  return new Promise((resolve, reject) => {
    const child = getSpawn()("python3", [SOLVER_PATH], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        PYTHONPATH: buildPythonPath(),
      },
      stdio: ["pipe", "pipe", "pipe"],
    });

    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("Python solver timed out"));
    }, PYTHON_TIMEOUT_MS);

    let stdout = "";
    let stderr = "";

    child.stdout.setEncoding("utf-8");
    child.stderr.setEncoding("utf-8");

    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });

    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });

    child.on("close", (code) => {
      clearTimeout(timer);
      const trimmed = stdout.trim();
      if (!trimmed) {
        reject(
          new Error(
            code === 0
              ? "Python solver produced no output"
              : `Python solver exited with code ${code}: ${stderr.trim()}`,
          ),
        );
        return;
      }

      try {
        const parsed = JSON.parse(trimmed) as SolverResponse;
        if (code === 0) {
          resolve(parsed);
          return;
        }
        // If the process signalled failure but returned structured JSON, surface it.
        resolve(parsed);
      } catch (error) {
        reject(
          new Error(
            `Failed to parse solver response: ${(error as Error).message}. Raw output: ${trimmed}`,
          ),
        );
      }
    });

    child.stdin.write(JSON.stringify({ expression }));
    child.stdin.end();
  });
}

export async function POST(request: NextRequest) {
  let body: RequestBody;
  try {
    body = (await request.json()) as RequestBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const expression = body.expression;
  if (typeof expression !== "string" || !expression.trim()) {
    return NextResponse.json(
      { ok: false, error: "'expression' must be a non-empty string." },
      { status: 400 },
    );
  }

  try {
    const solverResponse = await runSolver(expression.trim());
    if (!solverResponse.ok) {
      const status = solverResponse.error ? 400 : 500;
      return NextResponse.json(solverResponse, { status });
    }
    return NextResponse.json(solverResponse);
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: `Failed to execute solver: ${(error as Error).message}`,
      },
      { status: 500 },
    );
  }
}
