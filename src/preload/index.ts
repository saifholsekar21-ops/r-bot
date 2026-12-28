import { contextBridge } from "electron";
contextBridge.exposeInMainWorld("rbot", { version: "0.1.0", platform: process.platform });
export {};