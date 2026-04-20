const { Server } = require('socket.io');
let io;

exports.initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL,
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Client joins their personal room (buyer or vendor)
    socket.on('join_room', ({ userId, role }) => {
      const room = `${role}_${userId}`;
      socket.join(room);
      console.log(`${role} ${userId} joined room: ${room}`);
    });

    // Vendor joins order-specific room for updates
    socket.on('join_order', ({ orderId }) => {
      socket.join(`order_${orderId}`);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

exports.getIO = () => {
  if (!io) throw new Error('Socket.io not initialized!');
  return io;
};