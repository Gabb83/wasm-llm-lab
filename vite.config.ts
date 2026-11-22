import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Necessário para SharedArrayBuffer => WASM multithread no ONNX Runtime Web.
// Sem esses headers o ORT cai para 1 thread (e isso invalida a comparação).
const isolamentoDeOrigem = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { headers: isolamentoDeOrigem },
  preview: { headers: isolamentoDeOrigem },
  optimizeDeps: { exclude: ['onnxruntime-web', 'onnxruntime-web/wasm'] },
  worker: { format: 'es' },
})
