import { app, ipcMain, safeStorage } from 'electron';
import fs from 'node:fs/promises';
import path from 'node:path';

type SecretMap = Record<string, string>;
function filePath(): string {
  return path.join(app.getPath('userData'), 'secrets.json');
}
async function readSecrets(): Promise<SecretMap> {
  try {
    const raw = await fs.readFile(filePath(), 'utf8');
    return JSON.parse(raw) as SecretMap;
  } catch {
    return {};
  }
}
async function writeSecrets(values: SecretMap): Promise<void> {
  await fs.mkdir(app.getPath('userData'), { recursive: true });
  await fs.writeFile(filePath(), JSON.stringify(values), 'utf8');
}

export function registerSecretHandlers(): void {
  ipcMain.handle('patalking:secret:set', async (_event, ref: string, value: string) => {
    if (!safeStorage.isEncryptionAvailable()) throw new Error('OS secure storage is unavailable');
    const values = await readSecrets();
    values[ref] = safeStorage.encryptString(value).toString('base64');
    await writeSecrets(values);
  });
  ipcMain.handle('patalking:secret:get', async (_event, ref: string) => {
    if (!safeStorage.isEncryptionAvailable()) return undefined;
    const values = await readSecrets();
    const encoded = values[ref];
    return encoded ? safeStorage.decryptString(Buffer.from(encoded, 'base64')) : undefined;
  });
  ipcMain.handle('patalking:secret:delete', async (_event, ref: string) => {
    const values = await readSecrets();
    delete values[ref];
    await writeSecrets(values);
  });
}
