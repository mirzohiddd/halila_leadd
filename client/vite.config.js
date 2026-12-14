import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    // dev rejimida /api so'rovlari Node serverga boradi
    proxy: { '/api': 'http://localhost:3000' },
  },
});
