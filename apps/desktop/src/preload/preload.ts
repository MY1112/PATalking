import { contextBridge } from 'electron';

contextBridge.exposeInMainWorld('patalking', {
  appName: 'PATalking',
  platform: process.platform,
});
