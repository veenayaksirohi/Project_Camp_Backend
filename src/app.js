import express from 'express';
import cors from 'cors';
import router from './routes/Health.Routes.js';

const app = express();

app.use(express.json({ limit: '16kb' })); // Middleware to parse JSON bodies with a limit of 10MB
app.use(express.urlencoded({ extended: true, limit: '16kb' })); // Middleware to parse URL-encoded bodies with a limit of 10MB
app.use(express.static('public')); // Serve static files from the 'public' directory
app.use(cors()); // Enable CORS for all routes

// Example route
app.get('/', (req, res) => {
  res.send('Hello-World!');
});

app.use('/api', router);
export default app;
