import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

export const Login = (): JSX.Element => {
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const success = await login(loginId, password);
      if (success) {
        navigate('/dashboard');
      } else {
        setError('Invalid login ID or password. Please check your credentials.');
      }
    } catch (err) {
      setError('An error occurred during login. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center flex items-center justify-center"
      style={{
        backgroundImage: 'url(/mining-background.jpg)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)'
      }}
    >
      <div className="bg-white p-8 rounded-lg shadow-lg w-[400px]">
        <div className="mb-8">
          <img
            src="/logo.png"
            alt="Mindset Logo"
            className="h-8 mx-auto mb-6"
          />
          <h2 className="text-2xl font-semibold text-center text-gray-800">Login to Account</h2>
          <p className="text-center text-gray-600 mt-2">Please enter your login and password</p>
        </div>

        {error && (
          <div className="mb-4 p-2 bg-red-100 text-red-700 rounded-md text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Login ID
              </label>
              <input
                type="text"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="Username or Email"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#92d050]"
                required
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#92d050]"
                required
                disabled={isLoading}
              />
            </div>

            <div className="flex justify-between items-center">
              <Link
                to="/signup"
                className="text-sm text-[#92d050] hover:underline"
              >
                Don't have an account? Sign up
              </Link>
              <a
                href="#"
                className="text-sm text-[#92d050] hover:underline"
                onClick={(e) => e.preventDefault()}
              >
                Forget Password?
              </a>
            </div>

            <button
              type="submit"
              className="w-full bg-[#92d050] text-white py-2 rounded-md hover:bg-[#83bb48] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? 'Logging in...' : 'Login'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};