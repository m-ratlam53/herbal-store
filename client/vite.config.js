import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy to local backend in dev — keeps test data isolated from production
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor: React ecosystem
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          // Vendor: Animation (large, only needed on animated pages)
          'vendor-motion': ['framer-motion'],
          // Vendor: Forms + toast
          'vendor-ui': ['react-hook-form', 'react-hot-toast'],
          // Charts — admin only, already lazy-loaded
          'vendor-charts': ['recharts'],
        },
      },
    },
  },
});
