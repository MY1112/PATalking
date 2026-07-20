import type {
  ModelProfile,
  ModelProfileStore,
  SecretStore,
} from '../../../../packages/providers/src';

export class LocalModelProfileStore implements ModelProfileStore {
  constructor(
    private readonly storage: {
      getItem(key: string): string | null;
      setItem(key: string, value: string): void;
      removeItem(key: string): void;
    },
  ) {}
  private readonly key = 'patalking.model-profiles.v1';
  async list(): Promise<readonly ModelProfile[]> {
    const raw = this.storage.getItem(this.key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ModelProfile[]) : [];
  }
  async save(profile: ModelProfile): Promise<void> {
    const current = (await this.list()).filter((item) => item.id !== profile.id);
    const normalized = profile.isDefault
      ? current.map((item) => ({ ...item, isDefault: false }))
      : current;
    this.storage.setItem(this.key, JSON.stringify([...normalized, profile]));
  }
  async delete(profileId: string): Promise<void> {
    this.storage.setItem(
      this.key,
      JSON.stringify((await this.list()).filter((item) => item.id !== profileId)),
    );
  }
  async getDefault(): Promise<ModelProfile | undefined> {
    return (await this.list()).find((item) => item.isDefault && item.enabled);
  }
  async setDefault(profileId: string): Promise<void> {
    const profiles = await this.list();
    if (!profiles.some((item) => item.id === profileId && item.enabled))
      throw new Error('Model profile not found or disabled');
    this.storage.setItem(
      this.key,
      JSON.stringify(profiles.map((item) => ({ ...item, isDefault: item.id === profileId }))),
    );
  }
}

export class DesktopSecretStore implements SecretStore {
  async setSecret(ref: string, value: string): Promise<void> {
    if (!window.patalking?.secrets) throw new Error('Secure storage is unavailable');
    await window.patalking.secrets.set(ref, value);
  }
  async getSecret(ref: string): Promise<string | undefined> {
    return window.patalking?.secrets?.get(ref);
  }
  async deleteSecret(ref: string): Promise<void> {
    await window.patalking?.secrets?.delete(ref);
  }
}
