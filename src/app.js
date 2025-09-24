import express from 'express';
import cors from 'cors';
import {
  authRouter,
  healthRouter,
  projectRouter,
  taskRouter,
  notesRouter,
} from './routes/index.js';
import rateLimit from 'express-rate-limit';
import setupSwagger from './docs/swagger.js';
import { connectDB } from './configs/db.js';
import cookieParser from 'cookie-parser';

const app = express();

// ----- Rate limiting -----
// Global rate limiter: default 100 requests per 15 minutes
const globalLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: Number(process.env.RATE_LIMIT_MAX) || 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: { statusCode: 429, message: 'Too many requests, please try again later' },
});

// Stricter limiter for auth endpoints (prevent brute-force)
const authLimiter = rateLimit({
  windowMs: Number(process.env.AUTH_RATE_LIMIT_WINDOW_MS) || 10 * 60 * 1000, // 10 minutes
  max: Number(process.env.AUTH_RATE_LIMIT_MAX) || 10, // limit each IP to 10 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: { statusCode: 429, message: 'Too many auth attempts, please try again later' },
});

// Apply global limiter to all requests
app.use(globalLimiter);

app.use(express.json({ limit: '16kb' })); // Middleware to parse JSON bodies with a limit of 10MB
app.use(express.urlencoded({ extended: true, limit: '16kb' })); // Middleware to parse URL-encoded bodies with a limit of 10MB
app.use(express.static('public')); // Serve static files from the 'public' directory
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000', // Allow your frontend origin
    credentials: true, // Allow cookies to be sent
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
); // Enable CORS with credentials
app.use(cookieParser());

connectDB();
// Example route
app.get('/', (req, res) => {
  res.send('Hello-World!');
});
app.use('/api/v1', healthRouter);
// Apply auth-specific stricter limiter to auth routes
app.use('/api/v1/auth', authLimiter, authRouter);
app.use('/api/v1/projects/', projectRouter);
app.use('/api/v1/tasks/', taskRouter);
// Notes routes
app.use('/api/v1/notes/', notesRouter);

// Swagger UI (API documentation)
setupSwagger(app);

export default app;
