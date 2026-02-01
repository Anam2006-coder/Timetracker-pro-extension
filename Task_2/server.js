const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Store connected users
const users = new Map();
const rooms = new Map();

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log('New user connected:', socket.id);

    // Handle user joining
    socket.on('join', (userData) => {
        const { username, room } = userData;
        
        // Store user info
        users.set(socket.id, { username, room, id: socket.id });
        
        // Join the room
        socket.join(room);
        
        // Add user to room tracking
        if (!rooms.has(room)) {
            rooms.set(room, new Set());
        }
        rooms.get(room).add(socket.id);
        
        // Notify room about new user
        socket.to(room).emit('user-joined', {
            username,
            message: `${username} joined the chat`,
            timestamp: new Date().toLocaleTimeString()
        });
        
        // Send welcome message to user
        socket.emit('welcome', {
            message: `Welcome to ${room}, ${username}!`,
            timestamp: new Date().toLocaleTimeString()
        });
        
        // Update user list for the room
        updateRoomUsers(room);
        
        console.log(`${username} joined room: ${room}`);
    });

    // Handle chat messages
    socket.on('chat-message', (data) => {
        const user = users.get(socket.id);
        if (user) {
            const messageData = {
                username: user.username,
                message: data.message,
                timestamp: new Date().toLocaleTimeString(),
                userId: socket.id
            };
            
            // Send message to all users in the room
            io.to(user.room).emit('message', messageData);
            console.log(`Message from ${user.username} in ${user.room}: ${data.message}`);
        }
    });

    // Handle typing indicators
    socket.on('typing', () => {
        const user = users.get(socket.id);
        if (user) {
            socket.to(user.room).emit('user-typing', {
                username: user.username,
                userId: socket.id
            });
        }
    });

    socket.on('stop-typing', () => {
        const user = users.get(socket.id);
        if (user) {
            socket.to(user.room).emit('user-stop-typing', {
                userId: socket.id
            });
        }
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        const user = users.get(socket.id);
        if (user) {
            // Remove from room tracking
            if (rooms.has(user.room)) {
                rooms.get(user.room).delete(socket.id);
                if (rooms.get(user.room).size === 0) {
                    rooms.delete(user.room);
                }
            }
            
            // Notify room about user leaving
            socket.to(user.room).emit('user-left', {
                username: user.username,
                message: `${user.username} left the chat`,
                timestamp: new Date().toLocaleTimeString()
            });
            
            // Update user list for the room
            updateRoomUsers(user.room);
            
            // Remove user from tracking
            users.delete(socket.id);
            
            console.log(`${user.username} disconnected from ${user.room}`);
        }
    });

    // Function to update user list for a room
    function updateRoomUsers(room) {
        if (rooms.has(room)) {
            const roomUsers = Array.from(rooms.get(room)).map(socketId => {
                const user = users.get(socketId);
                return user ? { username: user.username, id: socketId } : null;
            }).filter(user => user !== null);
            
            io.to(room).emit('update-users', roomUsers);
        }
    }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Chat server running on port ${PORT}`);
    console.log(`Open http://localhost:${PORT} in your browser`);
});