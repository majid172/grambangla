import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import morgan from 'morgan';
import apiRoutes from './routes/index.js';
import { config } from './config/index.js';

const app: Application = express();

// Middlewares
app.use(cors({
  origin: '*',
  credentials: true,
}));
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));
if (config.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

app.use('/api', apiRoutes);

app.get('/', (_req: Request, res: Response) => {
  res.json({
    message: 'Welcome to Broccoli Organic Food API Service',
    docs: '/api/health',
    endpoints: {
      products: '/api/products',
      categories: '/api/categories',
      orders: '/api/orders',
      coupons: '/api/coupons',
      settings: '/api/settings',
      dashboard: '/api/dashboard/stats',
      customers: '/api/customers',
      contact: '/api/contact',
      newsletter: '/api/newsletter',
      auth: '/api/auth/login',
    },
  });
});

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: 'Endpoint not found' });
});

app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: config.nodeEnv == 'development' ? err.message : undefined,
  });
});

export default app;

