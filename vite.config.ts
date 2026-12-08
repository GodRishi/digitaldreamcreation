import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import express from 'express';
import loginHandler from './api/login.js';
import logoutHandler from './api/logout.js';
import authCheckHandler from './api/auth-check.js';
import videosHandler from './api/videos.js';
import uploadHandler from './api/upload.js';
import saveDraftHandler from './api/save-draft.js';
import publishHandler from './api/publish.js';
import uploadTokenHandler from './api/upload-token.js';

function localApiPlugin() {
  return {
    name: 'local-api-plugin',
    configureServer(server: { middlewares: { use: Function } }) {
      server.middlewares.use(express.json());

      server.middlewares.use(async (req: any, res: any, next: () => void) => {
        if (!req.url?.startsWith('/api/')) return next();

        const parsedUrl = new URL(req.url, 'http://localhost');
        const url = parsedUrl.pathname;
        req.query = Object.fromEntries(parsedUrl.searchParams.entries());

        try {
          if (url === '/api/login') {
            await loginHandler(req, res);
          } else if (url === '/api/logout') {
            await logoutHandler(req, res);
          } else if (url === '/api/auth-check') {
            await authCheckHandler(req, res);
          } else if (url === '/api/videos') {
            await videosHandler(req, res);
          } else if (url === '/api/upload') {
            await uploadHandler(req, res);
          } else if (url === '/api/save-draft') {
            await saveDraftHandler(req, res);
          } else if (url === '/api/publish') {
            await publishHandler(req, res);
          } else if (url === '/api/upload-token') {
            await uploadTokenHandler(req, res);
          } else {
            next();
          }
        } catch (err: unknown) {
          console.error('Local API middleware error:', err);
          res.statusCode = 500;
          res.end(JSON.stringify({ error: err instanceof Error ? err.message : 'Server error' }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  Object.assign(process.env, env);

  return {
    plugins: [react(), tailwindcss(), localApiPlugin()],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'three-vendor': ['three', '@react-three/fiber', '@react-three/drei'],
            'motion-vendor': ['gsap', 'lenis', 'framer-motion'],
          },
        },
      },
    },
  };
});
