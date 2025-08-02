import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import CreatePost from './pages/CreatePost';
import Login from './pages/Login';
import Register from './pages/Register';

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#D40448] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Main Layout Component
const MainLayout: React.FC = () => {
  const [activeItem, setActiveItem] = useState('dashboard');

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="flex">
        <Sidebar activeItem={activeItem} onItemClick={setActiveItem} />
        
        <div className="flex-1">
          <Header />
          
          <main className="p-6">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/create-post" element={<CreatePost />} />
              <Route path="/analytics" element={<div className="text-center py-20"><h2 className="text-2xl">Analytics Coming Soon</h2></div>} />
              <Route path="/campaigns" element={<div className="text-center py-20"><h2 className="text-2xl">Campaigns Coming Soon</h2></div>} />
              <Route path="/content" element={<div className="text-center py-20"><h2 className="text-2xl">Content Hub Coming Soon</h2></div>} />
              <Route path="/reels" element={<div className="text-center py-20"><h2 className="text-2xl">Reel Creator Coming Soon</h2></div>} />
              <Route path="/banners" element={<div className="text-center py-20"><h2 className="text-2xl">Banner Studio Coming Soon</h2></div>} />
              <Route path="/posts" element={<div className="text-center py-20"><h2 className="text-2xl">Post Automation Coming Soon</h2></div>} />
              <Route path="/audience" element={<div className="text-center py-20"><h2 className="text-2xl">Audience Coming Soon</h2></div>} />
              <Route path="/automation" element={<div className="text-center py-20"><h2 className="text-2xl">Automation Coming Soon</h2></div>} />
              <Route path="/settings" element={<div className="text-center py-20"><h2 className="text-2xl">Settings Coming Soon</h2></div>} />
            </Routes>
          </main>
        </div>
      </div>
    </div>
  );
};

// Auth Route Component (redirect if already logged in)
const AuthRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#D40448] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Auth Routes */}
        <Route 
          path="/login" 
          element={
            <AuthRoute>
              <Login />
            </AuthRoute>
          } 
        />
        <Route 
          path="/register" 
          element={
            <AuthRoute>
              <Register />
            </AuthRoute>
          } 
        />

        {/* Protected Routes */}
        <Route 
          path="/*" 
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          } 
        />
      </Routes>
    </AuthProvider>
  );
}

export default App;