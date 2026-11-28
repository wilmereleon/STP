/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_WS_URL: string
  readonly DEV: boolean
  readonly PROD: boolean
  readonly MODE: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

interface Window {
  stpDesktop?: {
    onOpenDocument(callback: (document: { name: string; content: string } | { name: string; error: string }) => void): () => void
  }
}
