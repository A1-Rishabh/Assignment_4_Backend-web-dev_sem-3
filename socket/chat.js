
import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';

function setupChat(server) {
  const io = new Server(server, {
    cors: {
      origin: '*'
    }
  });

  // Authenticate Socket Connection
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error('Authentication token required'));
    }

    try {
      socket.user = jwt.verify(token, process.env.JWT_SECRET);
      next();
    } catch (error) {
      next(new Error('Invalid authentication token'));
    }
  });

  io.on('connection', (socket) => {
    console.log('User connected:', socket.user.username);

    socket.join('general');

    // Join a Chat Room
    socket.on('joinRoom', (room) => {
      if (typeof room !== 'string' || !room.trim()) return;

      socket.join(room);
      console.log(socket.user.username + ' joined ' + room);
    });

    // Send Chat Message
    socket.on('chatMessage', (data) => {
      if (!data || typeof data.text !== 'string' || !data.text.trim()) {
        return;
      }

      const room = typeof data.room === 'string' && data.room.trim()
        ? data.room
        : 'general';

      io.to(room).emit('chatMessage', {
        user: socket.user.username,
        text: data.text
      });
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.user.username);
    });
  });

  return io;
}

export default setupChat;