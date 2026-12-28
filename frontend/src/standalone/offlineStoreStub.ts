/**
 * Lightweight stub used by the live CogWorks Vite build so the 1.88 MB offline
 * embeddedData.json payload is excluded when running against the local FastAPI backend.
 * Standalone portable builds use vite.standalone.config.ts without this alias.
 */
export const offlineStore: any = new Proxy(
  {
    ensureReady: () => Promise.resolve(),
  },
  {
    get(target, prop) {
      if (prop in target) return (target as any)[prop];
      return () => {
        throw new Error(`offlineStore.${String(prop)} is only available in standalone portable HTML builds.`);
      };
    },
  }
);
