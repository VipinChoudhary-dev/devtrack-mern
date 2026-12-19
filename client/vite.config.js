import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, root, '');
  return {
    envDir: root,
    plugins: [react()],
    server: { port: 5173, strictPort: true, proxy: { '/api': 'http://127.0.0.1:' + (env.PORT || 5055) } },
    test: { environment: 'jsdom', setupFiles: ['./src/testSetup.js'] }
  };
});
