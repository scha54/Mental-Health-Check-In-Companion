/**
 * MENTAL HEALTH CHECK-IN COMPANION - BACKEND ENTRYPOINT
 *
 * INSTALLATION & SETUP INSTRUCTIONS:
 * 1. Install all dependencies from root:
 *    $ npm install
 *
 * 2. Build the shared types package:
 *    $ npm run build --workspace=@companion/shared
 *
 * 3. Start the backend developer server:
 *    $ npm run dev:backend
 *    (Server runs at http://localhost:5000)
 *
 * 4. Build backend code for production:
 *    $ npm run build --workspace=@companion/backend
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { getHealth } from './controllers/health.controller';
import { getCheckIns, createCheckIn } from './controllers/checkin.controller';
import { getInsights } from './controllers/insights.controller';
import { getHistory } from './controllers/history.controller';

// Load environment variables
dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

// Setup Middlewares
app.use(express.json());
app.use(
  cors({
    origin: frontendUrl,
    credentials: true,
  }),
);

// API Routes
app.get('/api/health', getHealth);
app.get('/api/check-ins', getCheckIns);
app.post('/api/check-ins', createCheckIn);
app.post('/api/insights', getInsights);
app.get('/api/history', getHistory);

// Start server
app.listen(port, () => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
  console.log(`[server]: Allowing CORS requests from ${frontendUrl}`);
});
