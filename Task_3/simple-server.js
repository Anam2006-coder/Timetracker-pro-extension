const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'client/build')));

// In-memory storage
let documents = new Map();
let collaborators = new Map();

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Join document room
    socket.on('join-document', (data) => {
        const { documentId, username } = data;
        socket.join(documentId);
        
        // Get or create document
        if (!documents.has(documentId)) {
            documents.set(documentId, {
                documentId,
                title: 'Untitled Document',
                content: '',
                lastModified: new Date()
            });
        }
        
        // Add collaborator
        if (!collaborators.has(documentId)) {
            collaborators.set(documentId, new Map());
        }
        
        const collaborator = {
            userId: socket.id,
            username: username || `User-${socket.id.substring(0, 6)}`,
            cursor: { line: 0, ch: 0 },
            lastSeen: new Date()
        };
        
        collaborators.get(documentId).set(socket.id, collaborator);
        
        // Send document data
        const document = documents.get(documentId);
        socket.emit('document-data', {
            documentId,
            title: document.title,
            content: document.content,
            collaborators: Array.from(collaborators.get(documentId).values())
        });
        
        // Notify others
        socket.to(documentId).emit('user-joined', collaborator);
        
        // Update user list
        const allCollaborators = Array.from(collaborators.get(documentId).values());
        io.to(documentId).emit('update-users', allCollaborators);
        
        console.log(`${collaborator.username} joined document: ${documentId}`);
    });

    // Handle text changes
    socket.on('text-change', (data) => {
        const { documentId, content } = data;
        
        if (documents.has(documentId)) {
            const doc = documents.get(documentId);
            doc.content = content;
            doc.lastModified = new Date();
        }
        
        socket.to(documentId).emit('text-change', {
            content,
            userId: socket.id
        });
    });

    // Handle title changes
    socket.on('title-change', (data) => {
        const { documentId, title } = data;
        
        if (documents.has(documentId)) {
            documents.get(documentId).title = title;
        }
        
        socket.to(documentId).emit('title-change', { title });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        
        for (let [documentId, docCollaborators] of collaborators) {
            if (docCollaborators.has(socket.id)) {
                const collaborator = docCollaborators.get(socket.id);
                docCollaborators.delete(socket.id);
                
                socket.to(documentId).emit('user-left', {
                    userId: socket.id,
                    username: collaborator.username
                });
                
                const remainingCollaborators = Array.from(docCollaborators.values());
                socket.to(documentId).emit('update-users', remainingCollaborators);
            }
        }
    });
});

// API Routes
app.get('/api/documents', (req, res) => {
    const docs = Array.from(documents.values()).map(doc => ({
        documentId: doc.documentId,
        title: doc.title,
        lastModified: doc.lastModified
    }));
    res.json(docs);
});

app.get('/api/documents/:id', (req, res) => {
    const doc = documents.get(req.params.id);
    if (doc) {
        res.json(doc);
    } else {
        res.status(404).json({ error: 'Document not found' });
    }
});

app.post('/api/documents', (req, res) => {
    const { title } = req.body;
    const documentId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    
    const newDoc = {
        documentId,
        title: title || 'Untitled Document',
        content: '',
        lastModified: new Date()
    };
    
    documents.set(documentId, newDoc);
    res.json({ documentId, title: newDoc.title });
});

app.delete('/api/documents/:id', (req, res) => {
    const documentId = req.params.id;
    documents.delete(documentId);
    collaborators.delete(documentId);
    res.json({ message: 'Document deleted successfully' });
});

// Serve React app
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
});

// Find available port
const findAvailablePort = (startPort) => {
    return new Promise((resolve) => {
        const testServer = require('net').createServer();
        testServer.listen(startPort, () => {
            const port = testServer.address().port;
            testServer.close(() => resolve(port));
        });
        testServer.on('error', () => {
            resolve(findAvailablePort(startPort + 1));
        });
    });
};

// Start server with automatic port finding
const startServer = async () => {
    try {
        const PORT = await findAvailablePort(4567);
        server.listen(PORT, () => {
            console.log(`✅ Server running on port ${PORT}`);
            console.log(`🌐 Frontend: http://localhost:3000`);
            console.log(`🔗 Backend API: http://localhost:${PORT}/api`);
            console.log(`📝 Create documents at: http://localhost:3000`);
            console.log(`\n🔧 If port ${PORT} is different from 4567, update client/package.json proxy to: "http://localhost:${PORT}"`);
        });
    } catch (error) {
        console.error('Error starting server:', error);
    }
};

startServer();