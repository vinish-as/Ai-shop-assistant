import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AdminDashboard from './pages/AdminDashboard';
import ChatbotInterface from './pages/ChatbotInterface';
import ShopDashboard from './pages/ShopDashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setIsAuthenticated(true);
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
  };

  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <h1>🛍️ AI Shop Assistant</h1>
          {isAuthenticated ? (
            <div className="nav-content">
              <span className="user-info">
                <span className="user-greeting">👋 Welcome, {user?.name}</span>
                <span className="shop-badge">{user?.shopName}</span>
              </span>
              <div className="nav-buttons">
                <a href="/dashboard" className="nav-link">📊 Dashboard</a>
                <a href="/chatbot" className="nav-link">💬 Chatbot</a>
                <a href="/admin" className="nav-link">📦 Inventory</a>
                <button onClick={handleLogout} className="logout-btn">🚪 Logout</button>
              </div>
            </div>
          ) : (
            <div className="nav-buttons">
              <a href="/login" className="nav-link">🔑 Login</a>
              <a href="/register" className="nav-link">📝 Register</a>
            </div>
          )}
        </nav>

        <div className="container">
          <Routes>
            {/* Public Routes - Landing page redirects to login */}
            <Route path="/" element={<Navigate to="/login" />} />
            <Route path="/login" element={
              !isAuthenticated ? <Login onLogin={handleLogin} /> : <Navigate to="/dashboard" />
            } />
            <Route path="/register" element={
              !isAuthenticated ? <Register onLogin={handleLogin} /> : <Navigate to="/dashboard" />
            } />

            {/* Protected Routes - Require Authentication */}
            <Route path="/dashboard" element={
              isAuthenticated ? <ShopDashboard user={user} /> : <Navigate to="/login" />
            } />
            <Route path="/chatbot" element={
              isAuthenticated ? <ChatbotInterface /> : <Navigate to="/login" />
            } />
            <Route path="/admin" element={
              isAuthenticated ? <AdminDashboard /> : <Navigate to="/login" />
            } />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;