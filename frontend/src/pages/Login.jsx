import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!password) {
      newErrors.password = 'Password is required';
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setServerError('');
    setLoading(true);

    try {
      const user = await login({ email, password });
      if (user.role === 'SELLER') {
        navigate('/seller/dashboard');
      } else if (user.role === 'USER') {
        navigate('/');
      } else {
        navigate('/');
      }
    } catch (err) {
      let errorMessage = 'Login failed. Please check your credentials.';
      if (err.response?.data) {
        errorMessage = typeof err.response.data === 'string' 
          ? err.response.data 
          : err.response.data.message || errorMessage;
      } else if (err.message) {
        errorMessage = err.message;
      }
      setServerError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    if (role === 'customer') {
      setEmail('customer@test.com');
      setPassword('customer123');
    }
    setErrors({});
    setServerError('');
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Image with Overlay */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-cover bg-center" 
           style={{backgroundImage: 'url(https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&q=80)'}}>
        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-900/90 to-green-700/80"></div>
        
        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <h1 className="text-5xl font-bold mb-4 leading-tight">
            Welcome back to<br />Fresh Grocery
          </h1>
          <p className="text-xl text-green-100">
            Your favorite groceries delivered to your doorstep in minutes
          </p>
          
          {/* Demo Accounts on Left Side */}
          <div className="mt-12 space-y-3">
            <p className="text-sm font-medium text-green-200 mb-3">Quick Demo Access:</p>
            <button
              type="button"
              onClick={() => fillDemo('customer')}
              className="w-full max-w-xs text-left px-4 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg transition border border-white/20"
            >
              <span className="font-medium">👤 Customer Account</span>
              <span className="text-green-100 text-sm block mt-0.5">Try the shopping experience</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md">
          {/* Logo & Brand */}
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center space-x-2">
              <div className="text-4xl">🛒</div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Fresh Grocery</h2>
                <p className="text-sm text-gray-500">Sign in to continue</p>
              </div>
            </div>
          </div>

          {/* Create Account Link */}
          <div className="text-center mb-6">
            <span className="text-gray-600 text-sm">Don't have an account? </span>
            <Link to="/register" className="text-orange-600 hover:text-orange-700 font-medium text-sm">
              Create one
            </Link>
          </div>

          {/* Server Error */}
          {serverError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {serverError}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                  </svg>
                </div>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors({ ...errors, email: '' });
                    setServerError('');
                  }}
                  className={`w-full pl-12 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition ${
                    errors.email ? 'border-red-300 bg-red-50' : 'border-gray-300 bg-white'
                  }`}
                  placeholder="you@example.com"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors({ ...errors, password: '' });
                    setServerError('');
                  }}
                  className={`w-full pl-12 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition ${
                    errors.password ? 'border-red-300 bg-red-50' : 'border-gray-300 bg-white'
                  }`}
                  placeholder="Enter your password"
                />
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-800 text-white py-3.5 px-4 rounded-lg font-semibold hover:bg-green-900 focus:ring-4 focus:ring-green-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing in...
                </span>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Mobile Demo Accounts */}
          <div className="lg:hidden mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm font-medium text-gray-700 mb-3 text-center">Quick Demo Access:</p>
            <div className="space-y-2">
              <button onClick={() => fillDemo('customer')} className="w-full text-left px-4 py-2.5 bg-blue-50 hover:bg-blue-100 rounded-lg transition text-sm border border-blue-200">
                <span className="font-medium text-blue-900">👤 Customer</span>
              </button>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
