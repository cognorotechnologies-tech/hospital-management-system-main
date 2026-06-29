import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/users.routes';
import leadRoutes from './routes/leads.routes';
import dashboardRoutes from './routes/dashboard.routes';
import activityRoutes from './routes/activities.routes';
import followUpRoutes from './routes/followUps.routes';
import responseLibraryRoutes from './routes/responseLibrary.routes';
import surveyRoutes from './routes/surveys.routes';
import surveyResponseRoutes from './routes/surveyResponses.routes';
import surveyAnalyticsRoutes from './routes/surveyAnalytics.routes';
import meetingRoutes from './routes/meetings.routes';
import aiRoutes from './routes/ai.routes';
import leadFinderRoutes from './routes/leadFinder.routes';
import uploadRoutes from './routes/upload.routes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

dotenv.config();

// Trigger restart for new API key (Retry)
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
// Parse allowed origins
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map(origin => origin.trim());

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);

        if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'development') {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api', uploadRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/follow-ups', followUpRoutes);
app.use('/api/response-library', responseLibraryRoutes);
app.use('/api/surveys', surveyRoutes);
app.use('/api/survey-responses', surveyResponseRoutes);
app.use('/api/analytics/surveys', surveyAnalyticsRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/lead-finder', leadFinderRoutes);



// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
    console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚀 HM Sales CRM API Server
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ Server running on port ${PORT}
✅ Environment: ${process.env.NODE_ENV || 'development'}
✅ API Base URL: http://localhost:${PORT}/api
✅ Health Check: http://localhost:${PORT}/health
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
});

export default app;
