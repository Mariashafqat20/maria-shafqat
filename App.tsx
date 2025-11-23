import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './services/authContext';
import { Navbar } from './components/Navbar';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { SurveyBuilder } from './pages/SurveyBuilder';
import { SurveyViewer } from './pages/SurveyViewer';
import { SurveyAnalytics } from './pages/SurveyAnalytics';

const ProtectedRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/welcome" replace />;
  }
  return children;
};

const PublicRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
    const { user } = useAuth();
    if (user) {
        return <Navigate to="/dashboard" replace />;
    }
    return children;
}

const App: React.FC = () => {
  return (
    <AuthProvider>
      <HashRouter>
        <div className="min-h-screen flex flex-col font-sans text-slate-800">
          <Navbar />
          <main className="flex-grow container mx-auto px-4 py-8">
            <Routes>
              {/* Public Routes */}
              <Route path="/welcome" element={<PublicRoute><Landing /></PublicRoute>} />
              <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
              <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
              <Route path="/survey/:id" element={<SurveyViewer />} />

              {/* Protected Routes */}
              <Route
                path="/"
                element={<Navigate to="/dashboard" replace />}
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/create"
                element={
                  <ProtectedRoute>
                    <SurveyBuilder />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/edit/:id"
                element={
                  <ProtectedRoute>
                    <SurveyBuilder />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/analytics/:id"
                element={
                  <ProtectedRoute>
                    <SurveyAnalytics />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </main>
          <footer className="bg-white/50 backdrop-blur-sm border-t border-slate-200 py-6 text-center text-slate-500 text-sm">
            <p>&copy; 2025 SurveyMaster. Built for Web Engineering Lab.</p>
          </footer>
        </div>
      </HashRouter>
    </AuthProvider>
  );
};

export default App;