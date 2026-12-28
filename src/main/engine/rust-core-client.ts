import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { createInterface } from "node:readline";
import { randomUUID } from "node:crypto";

type CoreResponse<T> = { id: string; ok: boolean; result?: T; error?: string };
export type RustCoreHealth = {
  available: boolean;
  status: "ready" | "unavailable";
  version?: string;
  maxAgentsPerTask?: number;
  maxConcurrency?: number;
  reason?: string;
};

export class RustCoreClient {
  private child?: ChildProcessWithoutNullStreams;
  private readonly pending = new Map<string, {
    resolve: (value: unknown) => void;
    reject: (reason: Error) => void;
    timeout: NodeJS.Timeout;
  }>();

  constructor(private readonly executable: string) {}

  private start() {
    if (this.child && this.child.exitCode === null && !this.child.killed) return;
    const child = spawn(this.executable, ["--stdio"], {
      shell: false,
      windowsHide: true,
      stdio: ["pipe", "pipe", "pipe"]
    });
    this.child = child;

    const lines = createInterface({ input: child.stdout });
    lines.on("line", line => {
      let response: CoreResponse<unknown>;
      try { response = JSON.parse(line) as CoreResponse<unknown>; }
      catch {
        this.failPending(new Error("Rust core returned invalid JSON."));
        return;
      }
      const pending = this.pending.get(response.id);
      if (!pending) return;
      clearTimeout(pending.timeout);
      this.pending.delete(response.id);
      if (response.ok) pending.resolve(response.result);
      else pending.reject(new Error(response.error ?? "Rust core request failed."));
    });

    child.stderr.on("data", () => {
      // Keep diagnostic output away from the JSON-lines protocol on stdout.
    });
    child.on("error", error => {
      if (this.child === child) this.child = undefined;
      this.failPending(error);
    });
    child.on("exit", (code, signal) => {
      this.child = undefined;
      this.failPending(new Error(`Rust core exited (code ${code ?? "none"}, signal ${signal ?? "none"}).`));
    });
  }

  private failPending(error: Error) {
    for (const [id, pending] of this.pending) {
      clearTimeout(pending.timeout);
      pending.reject(error);
      this.pending.delete(id);
    }
  }

  private request<T>(command: string, payload: Record<string, unknown> = {}): Promise<T> {
    this.start();
    const child = this.child;
    if (!child?.stdin.writable) return Promise.reject(new Error("Rust core input is unavailable."));

    const id = randomUUID();
    return new Promise<T>((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error("Rust core request timed out."));
      }, 5_000);
      this.pending.set(id, { resolve: value => resolve(value as T), reject, timeout });
      child.stdin.write(`${JSON.stringify({ id, command, ...payload })}\\n`, error => {
        if (!error) return;
        clearTimeout(timeout);
        this.pending.delete(id);
        reject(error);
      });
    });
  }

  async validateTask(task: string): Promise<void> {
    await this.request("validateTask", { task });
  }

  async health(): Promise<RustCoreHealth> {
    try {
      const result = await this.request<{ version: string; maxAgentsPerTask: number; maxConcurrency: number }>("health");
      return { ...result, available: true, status: "ready" };
    } catch (error) {
      return {
        available: false,
        status: "unavailable",
        reason: error instanceof Error ? error.message : "Rust core could not start."
      };
    }
  }

  close() {
    this.child?.kill();
    this.child = undefined;
    this.failPending(new Error("Rust core client closed."));
  }
}
