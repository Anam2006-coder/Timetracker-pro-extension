import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Home, DocumentEditor } from './components';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/document/:id" element={<DocumentEditor />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;