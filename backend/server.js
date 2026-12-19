import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { Server } from 'socket.io';
import { connectDB, isMongoConnected } from './config/db.js';
import { ensureSeeded } from './config/store.js';
import aiRoutes from './routes/aiRoutes.js';
import authRoutes from './routes/authRoutes.js';
import communityRoutes from './routes/communityRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import { registerSocketHandlers } from './socket/socketHandler.js';

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  await connectDB();
  await ensureSeeded();

  const app = express();
  app.set('trust proxy', 1);

  const server = http.createServer(app);

  const allowedOriginFn = (origin, callback) => {
    if (!origin) return callback(null, true);
    try {
      const url = new URL(origin);
      const isLocal =
        url.hostname === 'localhost' ||
        url.hostname === '127.0.0.1';
      const matchesAppUrl =
        process.env.APP_URL && origin.startsWith(process.env.APP_URL.replace(/\/$/, ''));
      const isRunApp = url.hostname.endsWith('.run.app');
      if (isLocal || matchesAppUrl || isRunApp) {
        return callback(null, true);
      }
      return callback(null, false);
    } catch {
      return callback(null, false);
    }
  };

  const io = new Server(server, {
    cors: {
      origin: allowedOriginFn,
      credentials: true,
    },
  });
  app.set('io', io);
  registerSocketHandlers(io);

  app.use(
    cors({
      origin: allowedOriginFn,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Safe image upload serving with path containment verification
  const uploadsBaseDir = path.resolve(process.cwd(), 'backend', 'uploads');
  if (!fs.existsSync(uploadsBaseDir)) {
    fs.mkdirSync(uploadsBaseDir, { recursive: true });
  }

  app.get('/uploads/:filename', (req, res) => {
    const requested = req.params.filename;
    if (!requested || requested.includes('..') || requested.includes('/') || requested.includes('\\')) {
      return res.status(400).json({ message: 'Invalid file request.' });
    }
    const resolved = path.resolve(uploadsBaseDir, requested);
    if (!resolved.startsWith(uploadsBaseDir + path.sep) || !fs.existsSync(resolved)) {
      return res.status(404).json({ message: 'File not found.' });
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.sendFile(resolved);
  });

  // Health check
  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      app: 'Node-Connect',
      database: isMongoConnected() ? 'mongodb' : 'local-store',
    });
  });

  // API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/interviews', interviewRoutes);
  app.use('/api/messages', messageRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/community', communityRoutes);

  // Unknown API routes
  app.use('/api/*', (_req, res) => {
    res.status(404).json({ message: 'API endpoint not found.' });
  });

  // Vite dev middleware or production static serving
  const distDir = path.resolve(process.cwd(), 'dist');
  if (!isProduction && !fs.existsSync(path.join(distDir, 'index.html'))) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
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

  // Centralized error handler
  app.use((err, _req, res, _next) => {
    if (err?.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'Image must be 5 MB or smaller.' });
    }
    if (err?.message && err.message.includes('Only JPG, PNG, WEBP, and GIF')) {
      return res.status(400).json({ message: err.message });
    }
    console.error('[Node-Connect Server Error]', err);
    return res.status(err?.status || 500).json({
      message: err?.message || 'An unexpected server error occurred.',
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[Node-Connect] Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[Node-Connect] Failed to start server:', err);
  process.exit(1);
});
