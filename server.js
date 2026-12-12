
import express from 'express';
import http from 'http';
import dotenv from 'dotenv';

import { connectDB } from './database/db.js';
import authRoutes from './routes/auth.js';
import notesRoutes from './routes/notes.js';
import usersRoutes from './routes/users.js';
import setupChat from './socket/chat.js';

dotenv.config();

const app = express();
const server = http.createServer(app);

// Middleware
app.use(express.json());

// Home Route
app.get('/', (req, res) => {
  res.send('Secure Connect and Communication Platform is Running');
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/users', usersRoutes);

// Start Server
const startServer = async () => {
  try {
    await connectDB();

    setupChat(server);

    const PORT = process.env.PORT || 5000;

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.log('Server Error:', error.message);
    process.exit(1);
  }
};

startServer();