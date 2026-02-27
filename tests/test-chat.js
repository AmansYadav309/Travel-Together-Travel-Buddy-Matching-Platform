// Simple test script to check if the chat functionality is working
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Simple test route
app.get('/test-chat', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Chat server is running!',
        timestamp: new Date().toISOString()
    });
});

// Test Socket.IO connection
io.on('connection', (socket) => {
    console.log('Test client connected:', socket.id);
    
    socket.emit('test_message', {
        message: 'Hello from server!',
        timestamp: new Date().toISOString()
    });
    
    socket.on('disconnect', () => {
        console.log('Test client disconnected:', socket.id);
    });
});

const PORT = 3001; // Different port for testing
server.listen(PORT, () => {
    console.log(`🧪 Test chat server running on port ${PORT}`);
    console.log(`Visit http://localhost:${PORT}/test-chat to test`);
});

module.exports = { app, server, io };
