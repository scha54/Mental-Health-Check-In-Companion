/**
 * MENTAL HEALTH CHECK-IN COMPANION - FRONTEND ENTRYPOINT
 *
 * INSTALLATION & SETUP INSTRUCTIONS:
 * 1. Install all dependencies from root:
 *    $ npm install
 *
 * 2. Build the shared types package (required for frontend compilation):
 *    $ npm run build --workspace=@companion/shared
 *
 * 3. Start the Vite React development server:
 *    $ npm run dev:frontend
 *    (App runs at http://localhost:5173)
 *
 * 4. Build frontend for production:
 *    $ npm run build --workspace=@companion/frontend
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
