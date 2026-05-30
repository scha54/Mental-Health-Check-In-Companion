"use strict";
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const health_controller_1 = require("./controllers/health.controller");
const checkin_controller_1 = require("./controllers/checkin.controller");
const insights_controller_1 = require("./controllers/insights.controller");
const history_controller_1 = require("./controllers/history.controller");
// Load environment variables
dotenv_1.default.config();
const app = (0, express_1.default)();
const port = process.env.PORT || 5000;
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
// Setup Middlewares
app.use(express_1.default.json());
app.use((0, cors_1.default)({
    origin: frontendUrl,
    credentials: true,
}));
// API Routes
app.get('/api/health', health_controller_1.getHealth);
app.get('/api/check-ins', checkin_controller_1.getCheckIns);
app.post('/api/check-ins', checkin_controller_1.createCheckIn);
app.post('/api/insights', insights_controller_1.getInsights);
app.get('/api/history', history_controller_1.getHistory);
// Start server
app.listen(port, () => {
    console.log(`[server]: Server is running at http://localhost:${port}`);
    console.log(`[server]: Allowing CORS requests from ${frontendUrl}`);
});
//# sourceMappingURL=index.js.map