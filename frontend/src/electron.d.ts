export {};

declare global {
  interface Window {
    electronAPI?: {
      printRaw: (rawText: string, printerTarget?: string) => Promise<{ success: boolean; error?: string }>;
    };
  }
}
