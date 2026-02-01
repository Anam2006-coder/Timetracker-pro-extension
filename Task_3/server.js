const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'client/build')));

// MongoDB Connection
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/collaborative-editor');
        console.log('MongoDB connected successfully');
    } catch (error) {
        console.log('MongoDB connection failed, using in-memory storage');
        console.error(error.message);
    }
};

// Document Schema
const documentSchema = new mongoose.Schema({
    documentId: { type: String, required: true, unique: true },
    title: { type: String, default: 'Untitled Document' },
    content: { type: String, default: '' },
    lastModified: { type: Date, default: Date.now },
    collaborators: [{ 
        userId: String, 
        username: String, 
        cursor: { line: Number, ch: Number },
        lastSeen: { type: Date, default: Date.now }
    }]
});

const Document = mongoose.model('Document', documentSchema);

// In-memory storage fallback
let documentsMemory = new Map();
let collaboratorsMemory = new Map();

// Helper functions
const saveDocument = async (documentId, content, title = null) => {
    try {
        if (mongoose.connection.readyState === 1) {
            const updateData = { 
                content, 
                lastModified: new Date() 
            };
            if (title) updateData.title = title;
            
            await Document.findOneAndUpdate(
                { documentId },
                updateData,
                { upsert: true, new: true }
            );
        } else {
            // Fallback to memory
            const doc = documentsMemory.get(documentId) || { content: '', title: 'Untitled Document' };
            doc.content = content;
            if (title) doc.title = title;
            doc.lastModified = new Date();
            documentsMemory.set(documentId, doc);
        }
    } catch (error) {
        console.error('Error saving document:', error);
    }
};

const getDocument = async (documentId) => {
    try {
        if (mongoose.connection.readyState === 1) {
            let doc = await Document.findOne({ documentId });
            if (!doc) {
                doc = new Document({ documentId });
                await doc.save();
            }
            return doc;
        } else {
            // Fallback to memory
            return documentsMemory.get(documentId) || { 
                documentId, 
                content: '', 
                title: 'Untitled Document',
                collaborators: []
            };
        }
    } catch (error) {
        console.error('Error getting document:', error);
        return { documentId, content: '', title: 'Untitled Document', collaborators: [] };
    }
};

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Join document room
    socket.on('join-document', async (data) => {
        const { documentId, username } = data;
        socket.join(documentId);
        
        // Get document content
        const document = await getDocument(documentId);
        
        // Add user to collaborators
        const collaborator = {
            userId: socket.id,
            username: username || `User-${socket.id.substring(0, 6)}`,
            cursor: { line: 0, ch: 0 },
            lastSeen: new Date()
        };

        // Update collaborators in memory for real-time tracking
        if (!collaboratorsMemory.has(documentId)) {
            collaboratorsMemory.set(documentId, new Map());
        }
        collaboratorsMemory.get(documentId).set(socket.id, collaborator);

        // Send document data to user
        socket.emit('document-data', {
            documentId,
            title: document.title,
            content: document.content,
            collaborators: Array.from(collaboratorsMemory.get(documentId).values())
        });

        // Notify other users
        socket.to(documentId).emit('user-joined', collaborator);
        
        // Send updated user list to all users in the room
        const allCollaborators = Array.from(collaboratorsMemory.get(documentId).values());
        io.to(documentId).emit('update-users', allCollaborators);
        
        console.log(`${collaborator.username} joined document: ${documentId}`);
    });

    // Handle text changes
    socket.on('text-change', async (data) => {
        const { documentId, content, operation } = data;
        
        // Save document
        await saveDocument(documentId, content);
        
        // Broadcast changes to other users in the same document
        socket.to(documentId).emit('text-change', {
            content,
            operation,
            userId: socket.id
        });
        
        console.log(`Text changed in document ${documentId} by ${socket.id}`);
    });

    // Handle cursor position updates
    socket.on('cursor-change', (data) => {
        const { documentId, cursor } = data;
        
        // Update cursor position in memory
        if (collaboratorsMemory.has(documentId) && collaboratorsMemory.get(documentId).has(socket.id)) {
            const collaborator = collaboratorsMemory.get(documentId).get(socket.id);
            collaborator.cursor = cursor;
            collaborator.lastSeen = new Date();
        }

        // Broadcast cursor position to other users
        socket.to(documentId).emit('cursor-change', {
            userId: socket.id,
            cursor
        });
    });

    // Handle title changes
    socket.on('title-change', async (data) => {
        const { documentId, title } = data;
        
        // Save title
        await saveDocument(documentId, null, title);
        
        // Broadcast title change
        socket.to(documentId).emit('title-change', { title });
        
        console.log(`Title changed in document ${documentId}: ${title}`);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        
        // Remove user from all document collaborators
        for (let [documentId, collaborators] of collaboratorsMemory) {
            if (collaborators.has(socket.id)) {
                const collaborator = collaborators.get(socket.id);
                collaborators.delete(socket.id);
                
                // Notify other users
                socket.to(documentId).emit('user-left', {
                    userId: socket.id,
                    username: collaborator.username
                });
                
                // Send updated user list to remaining users
                const remainingCollaborators = Array.from(collaborators.values());
                socket.to(documentId).emit('update-users', remainingCollaborators);
            }
        }
    });
});

// API Routes
app.get('/api/documents', async (req, res) => {
    try {
        if (mongoose.connection.readyState === 1) {
            const documents = await Document.find({}, 'documentId title lastModified').sort({ lastModified: -1 });
            res.json(documents);
        } else {
            // Fallback to memory
            const docs = Array.from(documentsMemory.entries()).map(([id, doc]) => ({
                documentId: id,
                title: doc.title,
                lastModified: doc.lastModified
            }));
            res.json(docs);
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/documents/:id', async (req, res) => {
    try {
        const document = await getDocument(req.params.id);
        res.json(document);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/documents', async (req, res) => {
    try {
        const { title } = req.body;
        const documentId = require('uuid').v4();
        
        await saveDocument(documentId, '', title || 'Untitled Document');
        
        res.json({ documentId, title: title || 'Untitled Document' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/documents/:id', async (req, res) => {
    try {
        const documentId = req.params.id;
        
        if (mongoose.connection.readyState === 1) {
            await Document.findOneAndDelete({ documentId });
        } else {
            // Fallback to memory
            documentsMemory.delete(documentId);
        }
        
        // Remove collaborators from memory
        collaboratorsMemory.delete(documentId);
        
        res.json({ message: 'Document deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Serve React app
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
});

// Start server
const PORT = process.env.PORT || 4567;

const startServer = async () => {
    await connectDB();
    server.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        console.log(`Frontend: http://localhost:3000`);
        console.log(`Backend API: http://localhost:${PORT}/api`);
    });
};

startServer();