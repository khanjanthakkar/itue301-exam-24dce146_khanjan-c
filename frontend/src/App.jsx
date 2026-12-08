import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';

// split into its own chunk, downloaded only when /agent is opened
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

const agentFallback = (
  <div className="state"><div className="spinner" />Loading agent tools…</div>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/book" element={<ProtectedRoute><BookParcelPage /></ProtectedRoute>} />
          <Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage /></ProtectedRoute>} />
          <Route
            path="/agent"
            element={
              <ProtectedRoute role="agent">
                <Suspense fallback={agentFallback}>
                  <AgentPanel />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
