# Real-Time Collaborative Document Editor

A modern, real-time collaborative document editor built with React.js, Node.js, Socket.IO, and MongoDB. Multiple users can edit documents simultaneously with live updates, cursor tracking, and persistent storage.

## 🚀 Features

### Core Functionality
- **Real-time collaboration** with multiple users
- **Live text synchronization** across all connected clients
- **Persistent document storage** with MongoDB
- **Auto-save functionality** with visual indicators
- **Document management** (create, list, access)
- **User presence indicators** showing online collaborators

### User Interface
- **Modern React.js frontend** with responsive design
- **CodeMirror editor** with syntax highlighting
- **Dark/Light theme** toggle
- **Live collaborator avatars** with unique colors
- **Real-time connection status** indicators
- **Mobile-responsive design** for all devices

### Technical Features
- **Socket.IO** for real-time WebSocket communication
- **MongoDB** for document persistence
- **Express.js** RESTful API backend
- **Fallback in-memory storage** when MongoDB is unavailable
- **UUID-based document IDs** for security
- **CORS-enabled** for cross-origin requests

## 🛠️ Technology Stack

### Frontend
- **React.js 18** - Modern UI framework
- **React Router** - Client-side routing
- **CodeMirror 6** - Advanced text editor
- **Socket.IO Client** - Real-time communication
- **Lucide React** - Modern icon library

### Backend
- **Node.js** - Server runtime
- **Express.js** - Web framework
- **Socket.IO** - WebSocket server
- **Mongoose** - MongoDB ODM
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment configuration

### Database
- **MongoDB** - Primary document storage
- **In-memory fallback** - When MongoDB unavailable

## 📋 Prerequisites

Before running this application, make sure you have:

- **Node.js** (v14 or higher)
- **npm** (Node Package Manager)
- **MongoDB** (optional - app works without it using in-memory storage)

## 🔧 Installation & Setup

### 1. Clone and Navigate
```bash
cd Task_3
```

### 2. Install Backend Dependencies
```bash
npm install
```

### 3. Install Frontend Dependencies
```bash
cd client
npm install
cd ..
```

### 4. Environment Configuration
The `.env` file is already created with default settings:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/collaborative-editor
NODE_ENV=development
```

### 5. MongoDB Setup (Optional)
If you have MongoDB installed:
```bash
# Start MongoDB service
mongod

# Or if using MongoDB as a service
sudo systemctl start mongod
```

**Note:** The application will work without MongoDB using in-memory storage.

## 🚀 Running the Application

### Option 1: Development Mode (Recommended)
Run both frontend and backend simultaneously:
```bash
npm run dev
```

### Option 2: Separate Terminals
**Terminal 1 - Backend:**
```bash
npm run server
```

**Terminal 2 - Frontend:**
```bash
npm run client
```

### Option 3: Production Build
```bash
npm run build
npm start
```

## 🌐 Access the Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/api
- **Socket.IO:** ws://localhost:5000

## 📖 Usage Instructions

### Creating Documents
1. Open http://localhost:3000
2. Enter a document title
3. Click "Create Document"
4. You'll be redirected to the editor

### Collaborating
1. Share the document URL with others
2. Each user enters their name to join
3. See real-time changes as others type
4. View online collaborators in the sidebar

### Features Available
- **Real-time editing** - Changes appear instantly
- **Auto-save** - Documents save automatically
- **Theme toggle** - Switch between light/dark modes
- **Collaborator tracking** - See who's online
- **Document management** - Access recent documents from home

## 🏗️ Project Structure

```
Task_3/
├── server.js              # Express server with Socket.IO
├── package.json           # Backend dependencies
├── .env                   # Environment variables
├── README.md             # This documentation
└── client/               # React frontend
    ├── package.json      # Frontend dependencies
    ├── public/
    │   └── index.html    # HTML template
    └── src/
        ├── index.js      # React entry point
        ├── App.js        # Main app component
        ├── App.css       # Global styles
        └── components/
            ├── Home.js           # Document list page
            └── DocumentEditor.js # Collaborative editor
```

## 🔌 API Endpoints

### REST API
- `GET /api/documents` - List all documents
- `GET /api/documents/:id` - Get specific document
- `POST /api/documents` - Create new document

### Socket.IO Events
- `join-document` - Join a document room
- `text-change` - Broadcast text changes
- `cursor-change` - Share cursor positions
- `title-change` - Update document title
- `user-joined` - New collaborator notification
- `user-left` - Collaborator disconnect notification

## 🎯 Testing the Application

### Single User Testing
1. Open http://localhost:3000
2. Create a new document
3. Test editing functionality

### Multi-User Testing
1. Open multiple browser tabs/windows
2. Navigate to the same document URL
3. Enter different usernames
4. Test real-time collaboration

### Mobile Testing
1. Access from mobile browser
2. Test responsive design
3. Verify touch interactions

## 🔧 Customization Options

### Styling
- Modify `client/src/App.css` for visual changes
- Update color schemes and themes
- Adjust responsive breakpoints

### Features
- Add document permissions/access control
- Implement document versioning
- Add rich text formatting
- Create document templates
- Add export functionality (PDF, Word, etc.)

### Database
- Switch to PostgreSQL by updating Mongoose to Sequelize
- Add document encryption
- Implement user authentication
- Add document sharing permissions

## 🚨 Troubleshooting

### Common Issues

1. **Port conflicts:**
   - Change PORT in `.env` file
   - Kill processes using ports 3000/5000

2. **MongoDB connection:**
   - App works without MongoDB (uses memory)
   - Check MongoDB service status
   - Verify connection string in `.env`

3. **Dependencies:**
   - Run `npm install` in both root and client directories
   - Clear node_modules and reinstall if needed

4. **Socket.IO connection:**
   - Check CORS settings in server.js
   - Verify firewall settings
   - Test with different browsers

### Development Tips
- Use browser developer tools for debugging
- Check server console for connection logs
- Test with multiple browser tabs for collaboration
- Monitor network tab for Socket.IO connections

## 🔒 Security Considerations

- Input sanitization implemented
- UUID-based document IDs prevent guessing
- CORS properly configured
- No sensitive data in client-side code
- Room-based access control via Socket.IO

## 📈 Performance Features

- Efficient Socket.IO event handling
- Debounced auto-save (2-second delay)
- Optimized React re-renders
- Responsive design for all devices
- Fallback storage when database unavailable

## 🚀 Deployment Options

### Cloud Platforms
- **Heroku** - Easy deployment with MongoDB Atlas
- **Railway** - Modern deployment platform
- **Render** - Free tier available
- **DigitalOcean** - VPS deployment
- **AWS EC2** - Full control deployment

### Database Options
- **MongoDB Atlas** - Cloud MongoDB
- **Local MongoDB** - Self-hosted
- **In-memory** - No setup required (data not persistent)

## 📝 License

MIT License - Feel free to use and modify for your projects.



How to run:
npm run kill-ports
npm start

another terminal
cd client
npm start