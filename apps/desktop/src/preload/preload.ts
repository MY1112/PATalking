import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('patalking', {
  appName: 'PATalking',
  platform: process.platform,
  window: {
    minimize: () => ipcRenderer.invoke('patalking:window:minimize') as Promise<void>,
    toggleMaximize: () =>
      ipcRenderer.invoke('patalking:window:toggle-maximize') as Promise<boolean>,
    close: () => ipcRenderer.invoke('patalking:window:close') as Promise<void>,
    isMaximized: () => ipcRenderer.invoke('patalking:window:is-maximized') as Promise<boolean>,
  },
  secrets: {
    set: (ref: string, value: string) =>
      ipcRenderer.invoke('patalking:secret:set', ref, value) as Promise<void>,
    get: (ref: string) =>
      ipcRenderer.invoke('patalking:secret:get', ref) as Promise<string | undefined>,
    delete: (ref: string) => ipcRenderer.invoke('patalking:secret:delete', ref) as Promise<void>,
  },
});
