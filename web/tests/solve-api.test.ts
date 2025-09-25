import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import path from "node:path";
import { PassThrough, Writable } from "node:stream";
import { EventEmitter } from "node:events";

import { POST } from "@/app/api/solve/route";

type MockChildProcess = EventEmitter & {
  stdout: PassThrough;
  stderr: PassThrough;
  stdin: Writable & { written: string };
  kill: ReturnType<typeof vi.fn>;
};

type SpawnOptions = {
  stdout?: string;
  stderr?: string;
  code?: number;
  error?: Error;
  delay?: number;
};

function createChild({ stdout, stderr, code = 0, error, delay = 0 }: SpawnOptions): MockChildProcess {
  const child = new EventEmitter() as MockChildProcess;
  const stdoutStream = new PassThrough();
  const stderrStream = new PassThrough();
  const stdinStream = new Writable({
    write(chunk, _encoding, callback) {
      stdinStream.written += chunk.toString();
      callback();
    },
  }) as Writable & { written: string };
  stdinStream.written = "";

  child.stdout = stdoutStream;
  child.stderr = stderrStream;
  child.stdin = stdinStream;
  child.kill = vi.fn();

  setTimeout(() => {
    if (error) {
      child.emit("error", error);
      return;
    }
    if (stderr) {
      stderrStream.emit("data", stderr);
    }
    if (stdout) {
      stdoutStream.emit("data", stdout);
    }
    child.emit("close", code);
  }, delay);

  return child;
}

let spawnMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  spawnMock = vi.fn();
  (globalThis as { __casSolverSpawn__?: typeof spawnMock }).__casSolverSpawn__ = spawnMock;
  vi.useRealTimers();
});

afterEach(() => {
  delete (globalThis as { __casSolverSpawn__?: typeof spawnMock }).__casSolverSpawn__;
  vi.clearAllMocks();
  vi.useRealTimers();
});

describe("POST /api/solve", () => {
  it("returns solver payload when child process succeeds", async () => {
    const solverResponse = {
      ok: true,
      expression: "2x + 3 = 11",
      degree: 1,
      coeffs: ["-8", "2"],
      roots: ["4"],
      steps: [
        "Parsed linear polynomial with coefficients a=2, b=-8.",
        "Solved using -b/a.",
      ],
      warnings: [],
    };

    spawnMock.mockImplementation(() => createChild({ stdout: JSON.stringify(solverResponse) }));

    const response = await POST(new Request("http://localhost/api/solve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expression: "2x + 3 = 11" }),
    }) as any);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json).toEqual(solverResponse);
    expect(spawnMock).toHaveBeenCalledWith(
      "python3",
      [path.join(process.cwd(), "python", "solver.py")],
      expect.objectContaining({ env: expect.any(Object) }),
    );

    const child = spawnMock.mock.results[0].value as MockChildProcess;
    expect(child.stdin.written).toContain("2x + 3 = 11");
  });

  it("maps solver error payloads to HTTP 400", async () => {
    const solverResponse = {
      ok: false,
      error: "Unsupported symbol 'y'",
      warnings: [],
      steps: [],
      roots: [],
    };

    spawnMock.mockImplementation(() => createChild({ stdout: JSON.stringify(solverResponse) }));

    const response = await POST(new Request("http://localhost/api/solve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expression: "y + 1 = 0" }),
    }) as any);
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json).toMatchObject({
      ok: false,
      error: expect.stringContaining("Unsupported symbol"),
    });
  });

  it("returns 500 when solver emits invalid JSON", async () => {
    spawnMock.mockImplementation(() => createChild({ stdout: "not-json" }));

    const response = await POST(new Request("http://localhost/api/solve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expression: "x^2 - 1 = 0" }),
    }) as any);
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.ok).toBe(false);
    expect(json.error).toMatch(/Failed to execute solver/i);
  });

  it("returns 500 on child process error event", async () => {
    const error = new Error("spawn failed");
    spawnMock.mockImplementation(() => createChild({ error }));

    const response = await POST(new Request("http://localhost/api/solve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expression: "x + 1 = 0" }),
    }) as any);
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.error).toMatch(/spawn failed/);
  });
});
