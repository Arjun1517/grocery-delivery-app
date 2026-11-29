import { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../api/auth';

// Create the context - this is like a "global store" for auth state
const AuthContext = createContext(null);

// This is a custom hook that components will use to access auth state
// Think of it as a shortcut: instead of importing useContext + AuthContext everywhere,
// components just call useAuth()
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

// This component wraps our app and provides auth state to all children
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount, check if user is already logged in (token in localStorage)
  useEffect(() => {
    try {
      const currentUser = authAPI.getCurrentUser();
      // Validate the stored user has required fields and a valid role
      if (currentUser && currentUser.email && (currentUser.role === 'USER' || currentUser.role === 'SELLER')) {
        setUser(currentUser);
      } else {
        // Stale/invalid data — wipe it cleanly
        authAPI.logout();
      }
    } catch (e) {
      // Corrupted localStorage — wipe it
      authAPI.logout();
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    const data = await authAPI.login(credentials);
    const userData = {
      email: data.email,
      name: data.name,
      role: data.role
    };
    authAPI.saveAuth(data.token, userData);
    setUser(userData);
    return userData;
  };

  const register = async (userData) => {
    const data = await authAPI.register(userData);
    const user = {
      email: data.email,
      name: data.name,
      role: data.role
    };
    authAPI.saveAuth(data.token, user);
    setUser(user);
    return user;
  };

  const logout = () => {
    authAPI.logout();
    setUser(null);
  };

  // The value object contains everything we want to share with child components
  const value = {
    user,
    login,
    register,
    logout,
    loading,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
