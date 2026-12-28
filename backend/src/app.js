import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './modules/auth/auth.routes.js';
import publicMenuRoutes from './modules/menu/menu.public.routes.js';
import ownerMenuRoutes from './modules/menu/menu.owner.routes.js';
import { publicLimiter } from './middleware/rateLimits.js';
import helmet from 'helmet';
import { pool } from './db/pool.js';
import tableRoutes from './modules/tables/tables.routes.js';


export const app = express();

app.use(helmet());

app.use(cors ({
       origin: env.CORS_ORIGIN
    })
);

app.use(express.json({
     limit: '100kb'
 }));

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/public',publicLimiter, publicMenuRoutes);
app.use('/api/v1', ownerMenuRoutes);
app.use('/api/v1/tables', tableRoutes);
 
app.get('/api/v1/health', async(req, res) => {
    try{
        await pool.query('SELECTED 1'); 
        res.json({ status: 'ok' , database:'up', uptime: process.uptime() });
    }catch {
        res.status(503).json({ status: 'degraded', database: 'down' });
    }
});

app.use(notFound);
app.use(errorHandler);