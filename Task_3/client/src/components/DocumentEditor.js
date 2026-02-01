import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import io from 'socket.io-client';
import CodeMirror from '@uiw/react-codemirror';
import { markdown } from '@codemirror/lang-markdown';
import { oneDark } from '@codemirror/theme-one-dark';
import { EditorView } from '@codemirror/view';
import { ArrowLeft, Users, Save, Eye } from 'lucide-react';

const DocumentEditor = () => {
  const { id } = useParams();
  const [socket, setSocket] = useState(null);
  const [document, setDocument] = useState({ title: '', content: '' });
  const [collaborators, setCollaborators] = useState([]);
  const [username, setUsername] = useState(() => {
    // Get username from localStorage
    return localStorage.getItem('collaborativeEditor_username') || '';
  });
  const [isConnected, setIsConnected] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Get theme preference from localStorage
    return localStorage.getItem('collaborativeEditor_darkMode') === 'true';
  });
  const [isUsernameSet, setIsUsernameSet] = useState(false);
  const [showUsernamePrompt, setShowUsernamePrompt] = useState(!username);
  
  const editorRef = useRef(null);
  const saveTimeoutRef = useRef(null);

  // Initialize socket connection
  useEffect(() => {
    const newSocket = io();
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to server');
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from server');
    });

    return () => {
      newSocket.close();
    };
  }, []);

  // Join document when username is set
  useEffect(() => {
    if (socket && username && !isUsernameSet) {
      socket.emit('join-document', { documentId: id, username });
      setIsUsernameSet(true);
      setShowUsernamePrompt(false);
    }
  }, [socket, username, id, isUsernameSet]);

  // Save username and theme to localStorage
  useEffect(() => {
    if (username) {
      localStorage.setItem('collaborativeEditor_username', username);
    }
  }, [username]);

  useEffect(() => {
    localStorage.setItem('collaborativeEditor_darkMode', isDarkMode.toString());
  }, [isDarkMode]);

  // Socket event listeners
  useEffect(() => {
    if (!socket) return;

    socket.on('document-data', (data) => {
      setDocument({ title: data.title, content: data.content });
      setCollaborators(data.collaborators || []);
      setLastSaved(new Date());
    });

    socket.on('text-change', (data) => {
      if (data.userId !== socket.id) {
        setDocument(prev => ({ ...prev, content: data.content }));
        setLastSaved(new Date());
      }
    });

    socket.on('title-change', (data) => {
      setDocument(prev => ({ ...prev, title: data.title }));
    });

    socket.on('user-joined', (collaborator) => {
      setCollaborators(prev => {
        // Avoid duplicates
        const exists = prev.find(c => c.userId === collaborator.userId);
        if (exists) return prev;
        return [...prev, collaborator];
      });
    });

    socket.on('user-left', (data) => {
      setCollaborators(prev => prev.filter(c => c.userId !== data.userId));
    });

    socket.on('update-users', (users) => {
      setCollaborators(users);
    });

    socket.on('cursor-change', (data) => {
      // Handle cursor position updates
      console.log('Cursor change:', data);
    });

    return () => {
      socket.off('document-data');
      socket.off('text-change');
      socket.off('title-change');
      socket.off('user-joined');
      socket.off('user-left');
      socket.off('cursor-change');
      socket.off('update-users');
    };
  }, [socket]);

  // Handle content changes
  const handleContentChange = useCallback((value) => {
    setDocument(prev => ({ ...prev, content: value }));
    
    if (socket) {
      socket.emit('text-change', {
        documentId: id,
        content: value,
        operation: 'update'
      });
    }

    // Auto-save after 2 seconds of inactivity
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = setTimeout(() => {
      setLastSaved(new Date());
    }, 2000);
  }, [socket, id]);

  // Handle title changes
  const handleTitleChange = useCallback((e) => {
    const newTitle = e.target.value;
    setDocument(prev => ({ ...prev, title: newTitle }));
    
    if (socket) {
      socket.emit('title-change', {
        documentId: id,
        title: newTitle
      });
    }
  }, [socket, id]);

  // Generate user avatar
  const generateAvatar = (name) => {
    const colors = [
      '#3498db', '#e74c3c', '#2ecc71', '#f39c12', 
      '#9b59b6', '#1abc9c', '#34495e', '#e67e22'
    ];
    const colorIndex = name.charCodeAt(0) % colors.length;
    return {
      backgroundColor: colors[colorIndex],
      initials: name.substring(0, 2).toUpperCase()
    };
  };

  // Username prompt
  if (showUsernamePrompt) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '10px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
          textAlign: 'center',
          minWidth: '400px'
        }}>
          <h2 style={{ marginBottom: '1rem', color: '#2c3e50' }}>Join Document</h2>
          <p style={{ marginBottom: '2rem', color: '#7f8c8d' }}>
            Enter your name to start collaborating
          </p>
          <input
            type="text"
            placeholder="Your name..."
            defaultValue={username}
            style={{
              width: '100%',
              padding: '1rem',
              border: '2px solid #e1e8ed',
              borderRadius: '5px',
              fontSize: '1rem',
              marginBottom: '1rem'
            }}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && e.target.value.trim()) {
                setUsername(e.target.value.trim());
                setShowUsernamePrompt(false);
              }
            }}
            autoFocus
          />
          <button
            onClick={(e) => {
              const input = e.target.previousElementSibling;
              if (input.value.trim()) {
                setUsername(input.value.trim());
                setShowUsernamePrompt(false);
              }
            }}
            style={{
              width: '100%',
              padding: '1rem',
              background: 'linear-gradient(135deg, #3498db, #2980b9)',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              fontSize: '1rem',
              cursor: 'pointer'
            }}
          >
            Join Document
          </button>
          
          {username && (
            <div style={{ marginTop: '1rem' }}>
              <button
                onClick={() => {
                  localStorage.removeItem('collaborativeEditor_username');
                  setUsername('');
                }}
                style={{
                  background: 'transparent',
                  color: '#7f8c8d',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.9rem'
                }}
              >
                Use a different name
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="editor-container">
      {/* Header */}
      <div className="editor-header">
        <div className="editor-title">
          <Link to="/" className="btn btn-secondary">
            <ArrowLeft size={20} />
            Back
          </Link>
          <input
            type="text"
            value={document.title}
            onChange={handleTitleChange}
            placeholder="Untitled Document"
          />
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '1rem',
            fontSize: '0.9rem',
            color: '#7f8c8d'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div className={`status-indicator ${isConnected ? '' : 'offline'}`} 
                   style={{ backgroundColor: isConnected ? '#27ae60' : '#e74c3c' }} />
              {isConnected ? 'Connected' : 'Disconnected'}
            </div>
            {lastSaved && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Save size={16} />
                Saved {lastSaved.toLocaleTimeString()}
              </div>
            )}
          </div>
        </div>

        <div className="collaborators-section">
          <button
            onClick={() => setShowUsernamePrompt(true)}
            className="btn btn-secondary"
            style={{ marginRight: '1rem' }}
            title="Change username"
          >
            {username}
          </button>
          
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="btn btn-secondary"
            style={{ marginRight: '1rem' }}
          >
            <Eye size={20} />
            {isDarkMode ? 'Light' : 'Dark'}
          </button>
          
          <div className="collaborators-list">
            {collaborators.map((collaborator) => {
              const avatar = generateAvatar(collaborator.username);
              return (
                <div
                  key={collaborator.userId}
                  className="collaborator-avatar online"
                  style={{ backgroundColor: avatar.backgroundColor }}
                  title={collaborator.username}
                >
                  {avatar.initials}
                </div>
              );
            })}
          </div>
          
          <div style={{ 
            fontSize: '0.9rem', 
            color: '#7f8c8d',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <Users size={16} />
            {collaborators.length} online
          </div>
        </div>
      </div>

      {/* Main Editor */}
      <div className="editor-main">
        <div className="editor-content">
          <CodeMirror
            ref={editorRef}
            value={document.content}
            onChange={handleContentChange}
            extensions={[
              markdown(),
              EditorView.theme({
                '&': {
                  fontSize: '16px',
                  height: '100%'
                },
                '.cm-content': {
                  padding: '2rem',
                  minHeight: '100%',
                  fontFamily: 'system-ui, -apple-system, sans-serif',
                  lineHeight: '1.6'
                },
                '.cm-editor': {
                  height: '100%'
                },
                '.cm-scroller': {
                  height: '100%'
                }
              })
            ]}
            theme={isDarkMode ? oneDark : undefined}
            placeholder="Start typing your document..."
          />
        </div>

        {/* Sidebar */}
        <div className="editor-sidebar">
          <h3>
            <Users size={20} />
            Collaborators ({collaborators.length})
          </h3>
          
          {collaborators.length === 0 ? (
            <p style={{ color: '#7f8c8d', fontStyle: 'italic' }}>
              No other collaborators online
            </p>
          ) : (
            <div>
              {collaborators.map((collaborator) => {
                const avatar = generateAvatar(collaborator.username);
                const isCurrentUser = collaborator.userId === socket?.id;
                
                return (
                  <div
                    key={collaborator.userId}
                    className={`collaborator-item ${isCurrentUser ? 'active' : ''}`}
                  >
                    <div
                      className="collaborator-avatar"
                      style={{ 
                        backgroundColor: avatar.backgroundColor,
                        width: '32px',
                        height: '32px',
                        fontSize: '0.8rem'
                      }}
                    >
                      {avatar.initials}
                    </div>
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>
                        {collaborator.username}
                        {isCurrentUser && ' (You)'}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>
                        Online
                      </div>
                    </div>
                    <div className="status-indicator" />
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ marginTop: '2rem', padding: '1rem', background: '#f8f9fa', borderRadius: '6px' }}>
            <h4 style={{ marginBottom: '0.5rem', fontSize: '0.9rem' }}>Document Info</h4>
            <p style={{ fontSize: '0.8rem', color: '#7f8c8d', marginBottom: '0.5rem' }}>
              ID: {id}
            </p>
            <p style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>
              Characters: {document.content.length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentEditor;