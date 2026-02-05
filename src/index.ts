import express from 'express';
import dotenv from 'dotenv';
import helmet from 'helmet';
import cors from 'cors';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

import apiRoutes from './routes/api';

// Routes
app.use('/api', apiRoutes);
app.get('/', (req, res) => {
  res.json({ message: 'GhostSender API v1.0 - Online' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`[GhostSender] Server running on port ${PORT}`);
  console.log(`[GhostSender] Environment: ${process.env.NODE_ENV || 'development'}`);
});
