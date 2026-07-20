export {};

declare global {
  interface Window {
    patalking?: {
      readonly appName: string;
      readonly platform: string;
      readonly window?: {
        minimize(): Promise<void>;
        toggleMaximize(): Promise<boolean>;
        close(): Promise<void>;
        isMaximized(): Promise<boolean>;
      };
      readonly secrets?: {
        set(ref: string, value: string): Promise<void>;
        get(ref: string): Promise<string | undefined>;
        delete(ref: string): Promise<void>;
      };
    };
  }
}
