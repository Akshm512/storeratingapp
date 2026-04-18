import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { User, Shield, Store, PackageCheck } from 'lucide-react';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Header />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            
            {/* Public */}
            <Route path="/" element={<Navigate to="/login" />} />

            {/* Admin */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
                  <div className="text-center">
                    <Shield className="mx-auto h-16 w-16 text-blue-600" />
                    <h1 className="mt-4 text-4xl font-bold text-gray-900">Admin Dashboard</h1>
                    <p className="mt-2 text-lg text-gray-600">Stats, Users & Stores management coming soon!</p>
                  </div>
                </div>
              </ProtectedRoute>
            } />

            {/* User */}
            <Route path="/user/stores" element={
              <ProtectedRoute allowedRoles={['user']}>
                <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
                  <div className="text-center">
                    <User className="mx-auto h-16 w-16 text-green-600" />
                    <h1 className="mt-4 text-4xl font-bold text-gray-900">User Dashboard</h1>
                    <p className="mt-2 text-lg text-gray-600">Stores list with ratings coming soon!</p>
                  </div>
                </div>
              </ProtectedRoute>
            } />

            {/* Store Owner */}
            <Route path="/storeowner/dashboard" element={
              <ProtectedRoute allowedRoles={['store_owner']}>
                <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
                  <div className="text-center">
                    <Store className="mx-auto h-16 w-16 text-purple-600" />
                    <h1 className="mt-4 text-4xl font-bold text-gray-900">Store Owner Dashboard</h1>
                    <p className="mt-2 text-lg text-gray-600">Store ratings analytics coming soon!</p>
                  </div>
                </div>
              </ProtectedRoute>
            } />

            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

