// socketManager.js

const socketIO = require('socket.io')

let io;

function initSocket(server) {

  io = socketIO(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"] 
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);
  });
}

function getIo() {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
}

module.exports = { initSocket, getIo };