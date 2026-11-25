
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Necessário para SharedArrayBuffer => WASM multithread no ONNX Runtime Web.
const isolamentoDeOrigem = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  server: { headers: isolamentoDeOrigem },
  preview: { headers: isolamentoDeOrigem },

  optimizeDeps: {
    exclude: ['onnxruntime-web', 'onnxruntime-web/wasm'],
  },

  worker: { format: 'es' },
})
