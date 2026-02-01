import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Plus, Clock, Users, Trash2 } from 'lucide-react';

const Home = () => {
  const [documents, setDocuments] = useState([]);
  const [newDocTitle, setNewDocTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await fetch('/api/documents');
      const data = await response.json();
      setDocuments(data);
    } catch (error) {
      console.error('Error fetching documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const createDocument = async (e) => {
    e.preventDefault();
    if (!newDocTitle.trim()) return;

    setCreating(true);
    try {
      const response = await fetch('/api/documents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title: newDocTitle }),
      });
      
      const newDoc = await response.json();
      setNewDocTitle('');
      
      // Redirect to the new document
      window.location.href = `/document/${newDoc.documentId}`;
    } catch (error) {
      console.error('Error creating document:', error);
    } finally {
      setCreating(false);
    }
  };

  const deleteDocument = async (documentId, e) => {
    e.preventDefault(); // Prevent navigation
    e.stopPropagation();
    
    if (!window.confirm('Are you sure you want to delete this document? This action cannot be undone.')) {
      return;
    }

    setDeletingId(documentId);
    try {
      const response = await fetch(`/api/documents/${documentId}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setDocuments(prev => prev.filter(doc => doc.documentId !== documentId));
      } else {
        alert('Failed to delete document');
      }
    } catch (error) {
      console.error('Error deleting document:', error);
      alert('Error deleting document');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays - 1} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="home-container">
      <div className="home-header">
        <h1>
          <FileText size={40} style={{ marginRight: '1rem', color: '#3498db' }} />
          Collaborative Document Editor
        </h1>
        <p>
          Create, edit, and collaborate on documents in real-time with your team.
          Experience seamless collaboration with live cursors, instant updates, and persistent storage.
        </p>
      </div>

      <div className="actions-section">
        <form onSubmit={createDocument} className="create-document-form">
          <input
            type="text"
            placeholder="Enter document title..."
            value={newDocTitle}
            onChange={(e) => setNewDocTitle(e.target.value)}
            disabled={creating}
          />
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={creating || !newDocTitle.trim()}
          >
            {creating ? (
              <div className="loading-spinner" />
            ) : (
              <Plus size={20} />
            )}
            Create Document
          </button>
        </form>
      </div>

      <div className="documents-section">
        <h2>
          <Clock size={24} />
          Recent Documents
        </h2>
        
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <div className="loading-spinner" style={{ width: '40px', height: '40px' }} />
            <p style={{ marginTop: '1rem', color: '#7f8c8d' }}>Loading documents...</p>
          </div>
        ) : documents.length === 0 ? (
          <div className="empty-state">
            <FileText size={64} />
            <h3>No documents yet</h3>
            <p>Create your first document to get started with collaborative editing.</p>
          </div>
        ) : (
          <div className="documents-list">
            {documents.map((doc) => (
              <div key={doc.documentId} className="document-card-container">
                <Link
                  to={`/document/${doc.documentId}`}
                  className="document-card"
                >
                  <h3>{doc.title || 'Untitled Document'}</h3>
                  <p>
                    <Clock size={16} style={{ marginRight: '0.5rem' }} />
                    Last modified: {formatDate(doc.lastModified)}
                  </p>
                </Link>
                <button
                  onClick={(e) => deleteDocument(doc.documentId, e)}
                  className="delete-btn"
                  disabled={deletingId === doc.documentId}
                  title="Delete document"
                >
                  {deletingId === doc.documentId ? (
                    <div className="loading-spinner" style={{ width: '16px', height: '16px' }} />
                  ) : (
                    <Trash2 size={16} />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ 
        textAlign: 'center', 
        marginTop: '3rem', 
        padding: '2rem',
        background: 'white',
        borderRadius: '10px',
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)'
      }}>
        <h3 style={{ color: '#2c3e50', marginBottom: '1rem' }}>
          <Users size={24} style={{ marginRight: '0.5rem' }} />
          Features
        </h3>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: '2rem',
          marginTop: '2rem'
        }}>
          <div>
            <h4 style={{ color: '#3498db', marginBottom: '0.5rem' }}>Real-time Collaboration</h4>
            <p style={{ color: '#7f8c8d' }}>See changes instantly as others type</p>
          </div>
          <div>
            <h4 style={{ color: '#3498db', marginBottom: '0.5rem' }}>Live Cursors</h4>
            <p style={{ color: '#7f8c8d' }}>Track where collaborators are working</p>
          </div>
          <div>
            <h4 style={{ color: '#3498db', marginBottom: '0.5rem' }}>Auto-save</h4>
            <p style={{ color: '#7f8c8d' }}>Never lose your work with automatic saving</p>
          </div>
          <div>
            <h4 style={{ color: '#3498db', marginBottom: '0.5rem' }}>Responsive Design</h4>
            <p style={{ color: '#7f8c8d' }}>Works seamlessly on all devices</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;