// Socket.IO client connection
const socket = io();

// DOM elements
const loginContainer = document.getElementById('login-container');
const chatContainer = document.getElementById('chat-container');
const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username');
const roomInput = document.getElementById('room');
const roomNameDisplay = document.getElementById('room-name');
const userCountDisplay = document.getElementById('user-count');
const messagesContainer = document.getElementById('messages');
const messageInput = document.getElementById('message-input');
const sendBtn = document.getElementById('send-btn');
const usersList = document.getElementById('users-list');
const leaveBtn = document.getElementById('leave-btn');
const typingIndicator = document.getElementById('typing-indicator');
const typingText = document.getElementById('typing-text');

// User data
let currentUser = null;
let currentRoom = null;
let typingTimer = null;
let isTyping = false;

// Login form submission
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const username = usernameInput.value.trim();
    const room = roomInput.value.trim();
    
    if (username && room) {
        currentUser = username;
        currentRoom = room;
        
        // Join the room
        socket.emit('join', { username, room });
        
        // Switch to chat interface
        loginContainer.classList.add('hidden');
        chatContainer.classList.remove('hidden');
        
        // Update room display
        roomNameDisplay.innerHTML = `<i class="fas fa-hashtag"></i> ${room}`;
        
        // Focus on message input
        messageInput.focus();
    }
});

// Send message
function sendMessage() {
    const message = messageInput.value.trim();
    if (message) {
        socket.emit('chat-message', { message });
        messageInput.value = '';
        
        // Stop typing indicator
        if (isTyping) {
            socket.emit('stop-typing');
            isTyping = false;
        }
    }
}

// Send button click
sendBtn.addEventListener('click', sendMessage);

// Enter key to send message
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    } else {
        // Handle typing indicator
        if (!isTyping) {
            socket.emit('typing');
            isTyping = true;
        }
        
        clearTimeout(typingTimer);
        typingTimer = setTimeout(() => {
            socket.emit('stop-typing');
            isTyping = false;
        }, 1000);
    }
});

// Leave chat
leaveBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to leave the chat?')) {
        socket.disconnect();
        location.reload();
    }
});

// Socket event listeners

// Welcome message
socket.on('welcome', (data) => {
    addSystemMessage(data.message, data.timestamp);
});

// User joined
socket.on('user-joined', (data) => {
    addSystemMessage(data.message, data.timestamp);
});

// User left
socket.on('user-left', (data) => {
    addSystemMessage(data.message, data.timestamp);
});

// New message
socket.on('message', (data) => {
    addMessage(data);
});

// Update users list
socket.on('update-users', (users) => {
    updateUsersList(users);
});

// Typing indicators
socket.on('user-typing', (data) => {
    showTypingIndicator(data.username);
});

socket.on('user-stop-typing', (data) => {
    hideTypingIndicator();
});

// Functions

function addMessage(data) {
    const messageDiv = document.createElement('div');
    const isOwnMessage = data.userId === socket.id;
    
    messageDiv.className = `message ${isOwnMessage ? 'own' : 'other'}`;
    
    messageDiv.innerHTML = `
        ${!isOwnMessage ? `<div class="message-header">${data.username}</div>` : ''}
        <div class="message-text">${escapeHtml(data.message)}</div>
        <div class="message-time">${data.timestamp}</div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    scrollToBottom();
}

function addSystemMessage(message, timestamp) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message system';
    
    messageDiv.innerHTML = `
        <div class="message-text">${escapeHtml(message)}</div>
        <div class="message-time">${timestamp}</div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    scrollToBottom();
}

function updateUsersList(users) {
    usersList.innerHTML = '';
    
    users.forEach(user => {
        const li = document.createElement('li');
        li.innerHTML = `<i class="fas fa-circle" style="color: #4CAF50; margin-right: 8px; font-size: 8px;"></i>${escapeHtml(user.username)}`;
        usersList.appendChild(li);
    });
    
    // Update user count
    userCountDisplay.textContent = `${users.length} user${users.length !== 1 ? 's' : ''} online`;
}

function showTypingIndicator(username) {
    typingText.textContent = `${username} is typing...`;
    typingIndicator.classList.remove('hidden');
    scrollToBottom();
}

function hideTypingIndicator() {
    typingIndicator.classList.add('hidden');
}

function scrollToBottom() {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Handle connection errors
socket.on('connect_error', (error) => {
    console.error('Connection error:', error);
    alert('Failed to connect to chat server. Please try again.');
});

socket.on('disconnect', (reason) => {
    console.log('Disconnected:', reason);
    if (reason === 'io server disconnect') {
        // Server disconnected the socket, try to reconnect manually
        socket.connect();
    }
});

// Auto-focus username input on page load
window.addEventListener('load', () => {
    usernameInput.focus();
});