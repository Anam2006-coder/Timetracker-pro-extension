# Real-Time Chat Application

A modern, real-time chat application built with Socket.IO, Express.js, and vanilla JavaScript.

## Features

### Core Functionality
- **Real-time messaging** using WebSocket (Socket.IO)
- **Multiple chat rooms** support
- **User authentication** with username and room selection
- **Online users list** with live updates
- **Typing indicators** to show when users are typing
- **System notifications** for user join/leave events
- **Message timestamps** for all messages

### User Interface
- **Modern, responsive design** that works on desktop and mobile
- **Gradient backgrounds** and smooth animations
- **Font Awesome icons** for enhanced visual appeal
- **Clean message bubbles** with different styles for own/other messages
- **Sidebar with online users** list
- **Professional login screen**

### Technical Features
- **Express.js backend** serving static files and handling Socket.IO
- **Socket.IO for real-time communication**
- **Room-based chat system**
- **User session management**
- **Cross-browser compatibility**
- **Mobile-responsive design**

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)

### Installation Steps

1. **Navigate to the project directory:**
   ```bash
   cd Task_2
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```
   
   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   - Go to `http://localhost:3000`
   - Enter a username and room name
   - Start chatting!

## Usage Instructions

### Joining a Chat Room
1. Enter your desired username
2. Enter a room name (create new or join existing)
3. Click "Join Chat"

### Sending Messages
- Type your message in the input field
- Press Enter or click the send button
- Messages appear instantly for all users in the room

### Features Available
- **See who's online** in the sidebar
- **Typing indicators** show when others are typing
- **System messages** notify when users join/leave
- **Leave chat** button to exit the room

### Multiple Rooms
- Users can join different rooms simultaneously by opening multiple browser tabs
- Each room maintains its own user list and message history
- Room names are case-sensitive

## Project Structure

```
Task_2/
├── server.js              # Express server with Socket.IO
├── package.json           # Dependencies and scripts
├── README.md             # This file
└── public/               # Frontend files
    ├── index.html        # Main HTML structure
    ├── style.css         # Styling and responsive design
    └── script.js         # Client-side JavaScript and Socket.IO
```

## Technical Implementation

### Backend (server.js)
- **Express.js** server serving static files
- **Socket.IO** handling real-time connections
- **Room management** with user tracking
- **Event handling** for join, message, typing, disconnect

### Frontend (public/)
- **HTML5** semantic structure
- **CSS3** with Flexbox and Grid for responsive layout
- **Vanilla JavaScript** for DOM manipulation
- **Socket.IO client** for real-time communication

### Key Socket.IO Events
- `join` - User joins a room
- `chat-message` - Send/receive messages
- `typing` / `stop-typing` - Typing indicators
- `user-joined` / `user-left` - User status updates
- `update-users` - Online users list updates

## Browser Compatibility
- Chrome (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers (iOS Safari, Chrome Mobile)

## Deployment Options

### Local Development
```bash
npm run dev  # Uses nodemon for auto-restart
```

### Production
```bash
npm start    # Standard Node.js server
```

### Cloud Deployment
The app can be deployed to:
- Heroku
- Railway
- Render
- DigitalOcean
- AWS EC2

## Customization

### Styling
- Modify `public/style.css` for visual changes
- Update color scheme in CSS variables
- Adjust responsive breakpoints

### Features
- Add message history persistence
- Implement user avatars
- Add file sharing capabilities
- Create private messaging
- Add message reactions

## Security Considerations
- Input sanitization implemented
- XSS protection through HTML escaping
- No sensitive data stored client-side
- Room-based access control

## Performance
- Efficient Socket.IO event handling
- Minimal DOM manipulation
- Responsive design for all devices
- Optimized for multiple concurrent users

## Troubleshooting

### Common Issues
1. **Port already in use**: Change PORT in server.js
2. **Dependencies not installed**: Run `npm install`
3. **Browser compatibility**: Use modern browsers
4. **Connection issues**: Check firewall settings

### Development Tips
- Use browser developer tools for debugging
- Check server console for connection logs
- Test with multiple browser tabs for multi-user simulation

## License
MIT License - Feel free to use and modify for your projects.

