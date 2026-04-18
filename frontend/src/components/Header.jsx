import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';

const Header = () => {
  const { user, dispatch, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
    navigate('/login');
  };

  if (!isAuthenticated) return null;

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <Link to="/" className="flex items-center font-bold text-xl text-gray-900">
            Store Ratings
          </Link>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-700">{user?.name || user?.role}</span>
            <User className="h-5 w-5" />
            <button onClick={handleLogout} className="flex items-center space-x-1 text-gray-600 hover:text-gray-900">
              <LogOut className="h-5 w-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

