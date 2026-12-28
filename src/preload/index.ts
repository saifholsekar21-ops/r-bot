import { contextBridge, ipcRenderer } from "electron";
import type { RunEvent, TaskResult } from "../main/engine/types";
import type { RustCoreHealth } from "../main/engine/rust-core-client";

const api = {
  version: "0.3.0",
  platform: process.platform,
  runTask: (input: string): Promise<TaskResult> => ipcRenderer.invoke("rbot:task:run", input),
  getCoreStatus: (): Promise<RustCoreHealth> => ipcRenderer.invoke("rbot:core:status"),
  onTaskEvent: (callback: (event: RunEvent) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, payload: RunEvent) => callback(payload);
    ipcRenderer.on("rbot:task:event", listener);
    return () => ipcRenderer.removeListener("rbot:task:event", listener);
  }
};

contextBridge.exposeInMainWorld("rbot", api);
export type RBotApi = typeof api;
