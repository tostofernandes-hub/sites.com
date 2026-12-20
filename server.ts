/**
 * /server.ts
 * Ponto de entrada principal do servidor MenuForge (Node.js + Express).
 * Em desenvolvimento, monta o middleware do Vite na porta 3000.
 * Em produção, serve o bundle estático de /dist.
 */
import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createApiRouter, registerPublicMenuRoutes } from './server/routes.ts';
import { seedInitialMenus } from './server/seed.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

async function startServer(): Promise<void> {
  // Inicializa dados de demonstração (Imai Izakaya - Modelo 1 Japonês)
  seedInitialMenus();

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Rotas de API e cardápios públicos Handlebars
  app.use('/src/assets', express.static(path.join(__dirname, 'src', 'assets')));
  app.use('/api', createApiRouter());
  registerPublicMenuRoutes(app);

  // Tratamento de erros de upload/Multer em JSON
  app.use((err: Error, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err) {
      res.status(400).json({ error: err.message || 'Erro na requisição.' });
      return;
    }
    next();
  });

  const distDir = path.join(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (isProd) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MenuForge server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start MenuForge server:', err);
  process.exit(1);
});
