import React, { useState, useEffect } from 'react';

// This is a simplified, client-side only JWT decoder.
// In a real-world application, the token should be sent to a backend for verification.
function decodeJwt(token: string) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));

    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error("Error decoding JWT", e);
    return null;
  }
}

interface GoogleProfile {
    email: string;
    name: string;
    picture: string;
}

interface LoginProps {
  onLogin: (email: string) => boolean;
  onGoogleLogin: (profile: GoogleProfile) => boolean;
}

const Login: React.FC<LoginProps> = ({ onLogin, onGoogleLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!onLogin(email)) {
        setError("Login Failed: User not found. Please use an existing test account (e.g., user@example.com).");
    }
  };

  useEffect(() => {
    /* global google */
    // @ts-ignore
    if (window.google) {
        // @ts-ignore
        google.accounts.id.initialize({
            // IMPORTANT: Replace this with your actual Google Client ID
            client_id: "148328673757-i77a42b4dh0qf7dg2cu6lo0kvk4a5h3g.apps.googleusercontent.com",
            callback: handleCredentialResponse
        });
        // @ts-ignore
        google.accounts.id.renderButton(
            document.getElementById("googleSignInButton"),
            { theme: "outline", size: "large", width: "100%" } 
        );
    }
  }, []);

  const handleCredentialResponse = (response: any) => {
    setError('');
    const profileObj = decodeJwt(response.credential);
    if (profileObj) {
        onGoogleLogin({
            email: profileObj.email,
            name: profileObj.name,
            picture: profileObj.picture
        });
    } else {
        setError("Could not process Google Sign-In. Please try again.");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-8 space-y-8">
        <div className="text-center">
            <h1 className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">TaskFlow</h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{isRegister ? 'Create a new account' : 'Sign in to your account'}</p>
        </div>
        
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email address</label>
            <div className="mt-1">
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
                className="appearance-none block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100" 
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
            <div className="mt-1">
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
                className="appearance-none block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                placeholder="Password"
              />
            </div>
          </div>
          
          <div>
            <button 
              type="submit" 
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              {isRegister ? 'Register' : 'Sign in'}
            </button>
          </div>
        </form>
        
        {error && (
            <div className="text-center">
                <p className="text-sm text-red-500">{error}</p>
            </div>
        )}

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">Or continue with</span>
          </div>
        </div>

        <div className="flex justify-center">
            <div id="googleSignInButton"></div>
        </div>

        <div className="text-sm text-center">
            <button onClick={() => setIsRegister(!isRegister)} className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300">
              {isRegister ? 'Already have an account? Sign in' : "Don't have an account? Register"}
            </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
