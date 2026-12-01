import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
// Porta própria (5174): o front do SAEI continua na 5173 e os dois rodam juntos.
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    host: '0.0.0.0',
    port: 5174,
    watch: {
      usePolling: true, // Garante que salvar o arquivo no seu VS Code atualize a tela no navegador
    },
  },
})
