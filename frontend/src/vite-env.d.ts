/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_STANDALONE?: string;
  readonly VITE_SINGLE_APP?: string;
  readonly VITE_PAGES_DEMO?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Window {
  __COGWORKS_LIVE_SEED__?: {
    export_id?: string;
    app_id?: string;
    srs_cards?: any[];
    lab_progress?: Record<string, boolean>;
    drill_attempts?: any[];
  };
}
