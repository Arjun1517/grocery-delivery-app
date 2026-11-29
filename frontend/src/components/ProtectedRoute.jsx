import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// This component protects routes from unauthorized access
// It checks if user is logged in and has the required role
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    // Not logged in - redirect to correct login page based on path
    const currentPath = window.location.pathname;
    if (currentPath.startsWith('/seller')) {
      return <Navigate to="/seller/login" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Logged in but wrong role — redirect to their home
    if (user.role === 'SELLER') return <Navigate to="/seller/dashboard" replace />;
    if (user.role === 'USER')   return <Navigate to="/" replace />;
    return <Navigate to="/login" replace />;
  }

  // Authorized - render the protected content
  return children;
};

export default ProtectedRoute;
