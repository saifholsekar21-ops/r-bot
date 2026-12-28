import { app, BrowserWindow, ipcMain } from "electron";
import { join } from "node:path";
import { OpenAICompatibleRuntime } from "./engine/openai-compatible-runtime";
import { RexOrchestrator } from "./engine/orchestrator";
import { RustCoreClient } from "./engine/rust-core-client";
import type { RunEvent } from "./engine/types";

const runtime = new OpenAICompatibleRuntime({
  baseUrl: process.env.R_BOT_BASE_URL ?? "http://127.0.0.1:8080/v1",
  model: process.env.R_BOT_MODEL ?? "local-model",
  apiKey: process.env.R_BOT_API_KEY
});
const rex = new RexOrchestrator(runtime);
const rustCore = process.env.R_BOT_CORE_BIN
  ? new RustCoreClient(process.env.R_BOT_CORE_BIN)
  : undefined;

rex.subscribe((event: RunEvent) => {
  for (const window of BrowserWindow.getAllWindows()) {
    if (!window.isDestroyed()) window.webContents.send("rbot:task:event", event);
  }
});

ipcMain.handle("rbot:task:run", async (_event, input: unknown) => {
  if (typeof input !== "string") throw new Error("Task input must be text.");
  if (rustCore) await rustCore.validateTask(input);
  return rex.run(input);
});

ipcMain.handle("rbot:core:status", async () => {
  if (!rustCore) {
    return { available: false, status: "unavailable", reason: "R_BOT_CORE_BIN is not configured." };
  }
  return rustCore.health();
});

function createWindow() {
  const window = new BrowserWindow({
    width: 1440, height: 940, minWidth: 1100, minHeight: 720,
    backgroundColor: "#090b12", title: "R Bot",
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      contextIsolation: true, nodeIntegration: false
    }
  });
  if (process.env.ELECTRON_RENDERER_URL) void window.loadURL(process.env.ELECTRON_RENDERER_URL);
  else void window.loadFile(join(__dirname, "../renderer/index.html"));
}
app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on("before-quit", () => rustCore?.close());
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
