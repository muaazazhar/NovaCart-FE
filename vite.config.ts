import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: Number(env.VITE_DEV_PORT) || 5173,
      host: true,
    },
    build: {
      target: 'es2022',
      sourcemap: mode !== 'production',
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules')) {
              if (id.includes('antd') || id.includes('@ant-design')) {
                return 'antd';
              }
              if (
                id.includes('@reduxjs') ||
                id.includes('react-redux')
              ) {
                return 'redux';
              }
              if (id.includes('framer-motion')) {
                return 'motion';
              }
              if (
                id.includes('react-dom') ||
                id.includes('/react/') ||
                id.includes('react-router')
              ) {
                return 'vendor';
              }
            }
            return undefined;
          },
        },
      },
    },
  };
});
